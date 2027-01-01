import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { Vehicle, VehicleImage, VehicleStatus } from '../types/dealer';
import { INVENTORY as SAMPLE_INVENTORY } from '../data/inventory';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildFirestoreVehiclePayload,
  createImageItemId,
  firestoreDocToVehicle,
  getPrimaryImage,
  slugifyVehicleId,
  vehicleToDraft,
  type AdminImageItem,
  type AdminVehicleDraft,
} from '../utils/admin';
import { getVehicleTitle } from '../utils/inventory';

const VEHICLES_PATH = 'vehicles';

function normalizeImagesForSave(images: AdminImageItem[]): AdminImageItem[] {
  const valid = images.filter((img) => img.src.trim().length > 0).slice(0, 6);
  if (valid.length === 0) return [];
  const primary = getPrimaryImage(valid);
  const ordered = primary ? [primary, ...valid.filter((img) => img.id !== primary.id)] : valid;
  return ordered.map((img, idx) => ({
    id: /^[a-zA-Z0-9_\-]{2,100}$/.test(img.id) ? img.id : createImageItemId(idx),
    src: img.src.trim(),
    label: (img.label.trim() || `Photo ${idx + 1}`).slice(0, 60),
    isPrimary: idx === 0,
  }));
}

export async function fetchVehicleGallery(vehicleId: string): Promise<AdminImageItem[]> {
  const imagesPath = `${VEHICLES_PATH}/${vehicleId}/images`;
  try {
    const q = query(
      collection(db, imagesPath),
      where('order', '>=', 0),
      where('order', '<=', 9),
      limit(10)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        src: String(data.src ?? ''),
        label: String(data.label ?? 'Photo'),
        isPrimary: Boolean(data.isPrimary),
        order: Number(data.order ?? 0),
      };
    });
    items.sort((a, b) => a.order - b.order);
    return items.map(({ id, src, label, isPrimary }) => ({ id, src, label, isPrimary }));
  } catch {
    return [];
  }
}

export async function fetchVehicleGalleryForModal(vehicle: Vehicle): Promise<VehicleImage[]> {
  if (vehicle.isSampleListing && vehicle.images.length > 1) {
    return vehicle.images;
  }
  const items = await fetchVehicleGallery(vehicle.id);
  if (items.length === 0) {
    return vehicle.images;
  }
  const title = getVehicleTitle(vehicle);
  return items.map((img) => ({
    src: img.src,
    label: img.label,
    alt: `${title} – ${img.label} at Car Capital Kompally`,
  }));
}

export function useInventory() {
  const [liveVehicles, setLiveVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, VEHICLES_PATH),
      where('status', 'in', ['Available', 'Reserved', 'Sold']),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((snap) =>
          firestoreDocToVehicle(snap.data() as Record<string, unknown>, snap.id)
        );
        setLiveVehicles(docs);
        setLoadError(null);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        setLoadError(error instanceof Error ? error.message : 'Unable to load inventory.');
        try {
          handleFirestoreError(error, OperationType.LIST, VEHICLES_PATH);
        } catch {
          // Structured error already logged
        }
      }
    );

    return unsubscribe;
  }, []);

  const isUsingSampleFallback = !loading && liveVehicles.length === 0;
  const vehicles = isUsingSampleFallback ? SAMPLE_INVENTORY : liveVehicles;

  const addVehicle = useCallback(async (draft: AdminVehicleDraft): Promise<string> => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      throw new Error('You must be signed in as an admin to add vehicles.');
    }
    const year = Math.round(Number(draft.year));
    const uniqueSuffix = Date.now().toString(36).slice(-5);
    const vehicleId = slugifyVehicleId(year, draft.make, draft.model, draft.variant, uniqueSuffix);
    const orderedImages = normalizeImagesForSave(draft.images);
    const payload = buildFirestoreVehiclePayload({ ...draft, images: orderedImages }, vehicleId);
    const vehicleRef = doc(db, VEHICLES_PATH, vehicleId);
    const title = getVehicleTitle(payload);

    const batch = writeBatch(db);
    batch.set(vehicleRef, {
      ...payload,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    orderedImages.forEach((img, index) => {
      const imgRef = doc(db, `${VEHICLES_PATH}/${vehicleId}/images`, img.id);
      batch.set(imgRef, {
        id: img.id,
        src: img.src,
        label: img.label,
        alt: `${title} – ${img.label}`.slice(0, 200),
        order: index,
        isPrimary: index === 0,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    });

    try {
      await batch.commit();
      return vehicleId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${VEHICLES_PATH}/${vehicleId}`);
    }
  }, []);

  const updateVehicle = useCallback(async (vehicleId: string, draft: AdminVehicleDraft): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      throw new Error('You must be signed in as an admin to update vehicles.');
    }
    const orderedImages = normalizeImagesForSave(draft.images);
    const payload = buildFirestoreVehiclePayload({ ...draft, images: orderedImages }, vehicleId);
    const vehicleRef = doc(db, VEHICLES_PATH, vehicleId);
    const { id: _id, ...mutableFields } = payload;
    const title = getVehicleTitle(payload);

    // Fetch existing image IDs to replace/remove stale photos cleanly in one batch
    const existingImagesSnap = await getDocs(
      query(
        collection(db, `${VEHICLES_PATH}/${vehicleId}/images`),
        where('order', '>=', 0),
        where('order', '<=', 9),
        limit(10)
      )
    );
    const existingIds = new Set(existingImagesSnap.docs.map((d) => d.id));
    const nextIds = new Set(orderedImages.map((img) => img.id));

    const batch = writeBatch(db);
    batch.update(vehicleRef, {
      ...mutableFields,
      updatedAt: serverTimestamp(),
    });

    for (const oldId of existingIds) {
      if (!nextIds.has(oldId)) {
        batch.delete(doc(db, `${VEHICLES_PATH}/${vehicleId}/images`, oldId));
      }
    }

    orderedImages.forEach((img, index) => {
      const imgRef = doc(db, `${VEHICLES_PATH}/${vehicleId}/images`, img.id);
      if (existingIds.has(img.id)) {
        batch.update(imgRef, {
          label: img.label,
          alt: `${title} – ${img.label}`.slice(0, 200),
          order: index,
          isPrimary: index === 0,
        });
      } else {
        batch.set(imgRef, {
          id: img.id,
          src: img.src,
          label: img.label,
          alt: `${title} – ${img.label}`.slice(0, 200),
          order: index,
          isPrimary: index === 0,
          createdBy: uid,
          createdAt: serverTimestamp(),
        });
      }
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${VEHICLES_PATH}/${vehicleId}`);
    }
  }, []);

  const updateVehicleStatus = useCallback(async (vehicleId: string, status: VehicleStatus): Promise<void> => {
    const ref = doc(db, VEHICLES_PATH, vehicleId);
    try {
      await updateDoc(ref, {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${VEHICLES_PATH}/${vehicleId}`);
    }
  }, []);

  const deleteVehicle = useCallback(async (vehicleId: string): Promise<void> => {
    try {
      // Remove any subcollection gallery images first so no orphaned docs remain
      const imagesSnap = await getDocs(
        query(
          collection(db, `${VEHICLES_PATH}/${vehicleId}/images`),
          where('order', '>=', 0),
          where('order', '<=', 9),
          limit(10)
        )
      );
      if (!imagesSnap.empty) {
        const batch = writeBatch(db);
        imagesSnap.docs.forEach((imgDoc) => batch.delete(imgDoc.ref));
        batch.delete(doc(db, VEHICLES_PATH, vehicleId));
        await batch.commit();
      } else {
        await deleteDoc(doc(db, VEHICLES_PATH, vehicleId));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${VEHICLES_PATH}/${vehicleId}`);
    }
  }, []);

  const seedSampleInventory = useCallback(async (): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      throw new Error('You must be signed in as an admin to seed sample cars.');
    }
    const batch = writeBatch(db);
    for (const car of SAMPLE_INVENTORY) {
      const draft = vehicleToDraft(car);
      const orderedImages = normalizeImagesForSave(draft.images);
      const payload = buildFirestoreVehiclePayload({ ...draft, images: orderedImages }, car.id);
      const vehicleRef = doc(db, VEHICLES_PATH, car.id);
      const title = getVehicleTitle(payload);
      batch.set(vehicleRef, {
        ...payload,
        isSampleListing: true,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      orderedImages.forEach((img, index) => {
        const imgRef = doc(db, `${VEHICLES_PATH}/${car.id}/images`, img.id);
        batch.set(imgRef, {
          id: img.id,
          src: img.src,
          label: img.label,
          alt: `${title} – ${img.label}`.slice(0, 200),
          order: index,
          isPrimary: index === 0,
          createdBy: uid,
          createdAt: serverTimestamp(),
        });
      });
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, VEHICLES_PATH);
    }
  }, []);

  return {
    vehicles,
    liveVehicles,
    loading,
    loadError,
    isUsingSampleFallback,
    addVehicle,
    updateVehicle,
    updateVehicleStatus,
    deleteVehicle,
    seedSampleInventory,
  };
}
