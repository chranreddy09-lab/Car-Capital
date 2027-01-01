import type {
  BodyType,
  FuelType,
  TransmissionType,
  Vehicle,
  VehicleStatus,
} from '../types/dealer';
import { getVehicleTitle } from './inventory';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'chranreddy09@gmail.com';
export const MAX_IMAGE_URL_LEN = 350000;

export const VEHICLE_IMAGE_PRESETS = [
  {
    label: 'Grey SUV (Creta style)',
    src: '/src/assets/images/car_creta_sx_1798808985505.jpg',
  },
  {
    label: 'White SUV (Seltos style)',
    src: '/src/assets/images/car_seltos_htx_1798808987678.jpg',
  },
  {
    label: 'Graphite MPV (Innova style)',
    src: '/src/assets/images/car_innova_crysta_1798808988781.jpg',
  },
  {
    label: 'Interior Cabin',
    src: '/src/assets/images/car_interior_cabin_1798808988371.jpg',
  },
  {
    label: 'Delivery Bay',
    src: '/src/assets/images/gallery_delivery_bay_1798808989119.jpg',
  },
  {
    label: 'Showroom Floor',
    src: '/src/assets/images/hero_showroom_1798808987099.jpg',
  },
] as const;

export const PHOTO_LABEL_SUGGESTIONS = [
  'Exterior Front 3/4',
  'Exterior Rear 3/4',
  'Side Profile',
  'Interior Cabin',
  'Dashboard & Cockpit',
  'Rear Seats',
  'Boot Space',
  'Engine Bay',
] as const;

export interface AdminImageItem {
  id: string;
  src: string;
  label: string;
  isPrimary: boolean;
}

export interface AdminVehicleDraft {
  id?: string;
  year: string;
  make: string;
  model: string;
  variant: string;
  priceInr: string;
  fuel: FuelType;
  transmission: TransmissionType;
  bodyType: BodyType;
  kmDriven: string;
  ownership: string;
  color: string;
  registration: string;
  insurance: string;
  location: string;
  status: VehicleStatus;
  featured: boolean;
  summary: string;
  highlightsText: string;
  images: AdminImageItem[];
}

export type AdminVehicleErrors = Partial<Record<keyof AdminVehicleDraft | 'imageUrl', string>>;

export function createImageItemId(index: number = 0): string {
  return `img-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyDraft(): AdminVehicleDraft {
  return {
    year: String(new Date().getFullYear()),
    make: '',
    model: '',
    variant: '',
    priceInr: '',
    fuel: 'Petrol',
    transmission: 'Automatic',
    bodyType: 'SUV',
    kmDriven: '',
    ownership: '1st Owner',
    color: '',
    registration: 'TS 07 (Telangana)',
    insurance: 'Comprehensive',
    location: 'Kompally Showroom',
    status: 'Available',
    featured: false,
    summary: '',
    highlightsText: '',
    images: [
      {
        id: createImageItemId(0),
        src: VEHICLE_IMAGE_PRESETS[0].src,
        label: 'Exterior Front 3/4',
        isPrimary: true,
      },
    ],
  };
}

export function vehicleToDraft(vehicle: Vehicle, subcollectionImages?: AdminImageItem[]): AdminVehicleDraft {
  const images: AdminImageItem[] =
    subcollectionImages && subcollectionImages.length > 0
      ? subcollectionImages
      : vehicle.images
          .filter((img) => Boolean(img.src))
          .slice(0, 6)
          .map((img, idx) => ({
            id: createImageItemId(idx),
            src: img.src,
            label: (img.label || `Photo ${idx + 1}`).slice(0, 60),
            isPrimary: idx === 0,
          }));

  if (images.length > 0 && !images.some((img) => img.isPrimary)) {
    images[0] = { ...images[0], isPrimary: true };
  }

  return {
    id: vehicle.id,
    year: String(vehicle.year),
    make: vehicle.make,
    model: vehicle.model,
    variant: vehicle.variant,
    priceInr: String(vehicle.priceInr),
    fuel: vehicle.fuel,
    transmission: vehicle.transmission,
    bodyType: vehicle.bodyType,
    kmDriven: String(vehicle.kmDriven),
    ownership: vehicle.ownership,
    color: vehicle.color,
    registration: vehicle.registration,
    insurance: vehicle.insurance,
    location: vehicle.location,
    status: vehicle.status,
    featured: vehicle.featured,
    summary: vehicle.summary,
    highlightsText: vehicle.highlights.join('\n'),
    images,
  };
}

export function slugifyVehicleId(
  year: number,
  make: string,
  model: string,
  variant: string,
  suffix?: string
): string {
  const base = `${year}-${make}-${model}-${variant}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const trimmed = base.slice(0, 82) || 'vehicle';
  const finalId = suffix ? `${trimmed}-${suffix.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}` : trimmed;
  return finalId.slice(0, 100);
}

export function isAllowedImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > MAX_IMAGE_URL_LEN) return false;
  if (
    trimmed.length <= 500 &&
    /^\/src\/assets\/images\/[a-zA-Z0-9_\-]+\.(jpg|jpeg|png|webp)$/.test(trimmed)
  ) {
    return true;
  }
  if (trimmed.length <= 500 && /^https:\/\/[^\s]+$/.test(trimmed)) {
    return true;
  }
  if (
    trimmed.startsWith('data:image/jpeg;base64,') ||
    trimmed.startsWith('data:image/webp;base64,') ||
    trimmed.startsWith('data:image/png;base64,')
  ) {
    return trimmed.length >= 24;
  }
  return false;
}

export function getPrimaryImage(images: AdminImageItem[]): AdminImageItem | undefined {
  return images.find((img) => img.isPrimary) ?? images[0];
}

export function parseHighlights(raw: string): string[] {
  return raw
    .split(/\r?\n|,/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.slice(0, 160))
    .slice(0, 12);
}

export function validateAdminVehicleDraft(draft: AdminVehicleDraft): AdminVehicleErrors {
  const errors: AdminVehicleErrors = {};

  const year = Number(draft.year);
  if (!draft.year.trim() || !Number.isInteger(year) || year < 1990 || year > 2030) {
    errors.year = 'Enter a valid year between 1990 and 2030.';
  }

  const make = draft.make.trim();
  if (make.length < 1 || make.length > 50) {
    errors.make = 'Make is required (max 50 characters).';
  }

  const model = draft.model.trim();
  if (model.length < 1 || model.length > 80) {
    errors.model = 'Model is required (max 80 characters).';
  }

  if (draft.variant.trim().length > 80) {
    errors.variant = 'Variant must be 80 characters or fewer.';
  }

  const priceRaw = draft.priceInr.trim();
  const price = Number(priceRaw);
  if (!priceRaw || !Number.isFinite(price) || price < 50000 || price > 50000000) {
    errors.priceInr = 'Enter a price between ₹50,000 and ₹5,00,00,000.';
  }

  const kmRaw = draft.kmDriven.trim();
  const km = Number(kmRaw);
  if (!kmRaw || !Number.isFinite(km) || km < 0 || km > 1000000) {
    errors.kmDriven = 'Enter KM driven between 0 and 10,00,000.';
  }

  if (draft.ownership.trim().length < 1 || draft.ownership.trim().length > 40) {
    errors.ownership = 'Ownership is required (max 40 characters).';
  }

  if (draft.color.trim().length < 1 || draft.color.trim().length > 50) {
    errors.color = 'Color is required (max 50 characters).';
  }

  if (draft.registration.trim().length < 1 || draft.registration.trim().length > 50) {
    errors.registration = 'Registration is required (max 50 characters).';
  }

  if (draft.insurance.trim().length < 1 || draft.insurance.trim().length > 80) {
    errors.insurance = 'Insurance status is required (max 80 characters).';
  }

  if (draft.location.trim().length < 1 || draft.location.trim().length > 80) {
    errors.location = 'Showroom location is required (max 80 characters).';
  }

  if (draft.summary.trim().length > 600) {
    errors.summary = 'Summary must be 600 characters or fewer.';
  }

  if (draft.images.length > 6) {
    errors.images = 'You can attach up to 6 photos per vehicle.';
  } else {
    const invalidImg = draft.images.find((img) => !img.src.trim() || !isAllowedImageUrl(img.src));
    if (invalidImg) {
      errors.images = 'One or more photos use an invalid URL or exceed the size limit.';
    }
  }

  return errors;
}

export interface FirestoreVehiclePayload {
  id: string;
  year: number;
  make: string;
  model: string;
  variant: string;
  priceInr: number;
  fuel: FuelType;
  transmission: TransmissionType;
  bodyType: BodyType;
  kmDriven: number;
  ownership: string;
  color: string;
  registration: string;
  insurance: string;
  location: string;
  status: VehicleStatus;
  featured: boolean;
  isSampleListing: boolean;
  summary: string;
  highlights: string[];
  imageUrl: string;
  imageAlt: string;
}

export function buildFirestoreVehiclePayload(
  draft: AdminVehicleDraft,
  vehicleId: string
): FirestoreVehiclePayload {
  const year = Math.round(Number(draft.year));
  const make = draft.make.trim().slice(0, 50);
  const model = draft.model.trim().slice(0, 80);
  const variant = draft.variant.trim().slice(0, 80);
  const title = getVehicleTitle({ year, make, model, variant });
  const primary = getPrimaryImage(draft.images);
  const imageUrl = (primary?.src ?? '').trim().slice(0, MAX_IMAGE_URL_LEN);

  return {
    id: vehicleId,
    year,
    make,
    model,
    variant,
    priceInr: Math.round(Number(draft.priceInr)),
    fuel: draft.fuel,
    transmission: draft.transmission,
    bodyType: draft.bodyType,
    kmDriven: Math.round(Number(draft.kmDriven)),
    ownership: draft.ownership.trim().slice(0, 40),
    color: draft.color.trim().slice(0, 50),
    registration: draft.registration.trim().slice(0, 50),
    insurance: draft.insurance.trim().slice(0, 80),
    location: draft.location.trim().slice(0, 80),
    status: draft.status,
    featured: Boolean(draft.featured),
    isSampleListing: false,
    summary: draft.summary.trim().slice(0, 600),
    highlights: parseHighlights(draft.highlightsText),
    imageUrl,
    imageAlt: `${title} ${draft.color.trim()} pre-owned ${draft.bodyType} at Car Capital Kompally`.slice(0, 200),
  };
}

export function firestoreDocToVehicle(data: Record<string, unknown>, fallbackId: string): Vehicle {
  const year = Number(data.year) || 2022;
  const make = String(data.make ?? '');
  const model = String(data.model ?? '');
  const variant = String(data.variant ?? '');
  const title = getVehicleTitle({ year, make, model, variant });
  const imageUrl = String(data.imageUrl ?? '');
  const imageAlt = String(data.imageAlt ?? `${title} at Car Capital Kompally`);
  const highlights = Array.isArray(data.highlights)
    ? data.highlights.filter((item): item is string => typeof item === 'string')
    : [];

  return {
    id: String(data.id ?? fallbackId),
    year,
    make,
    model,
    variant,
    priceInr: Number(data.priceInr) || 0,
    fuel: (data.fuel as FuelType) || 'Petrol',
    transmission: (data.transmission as TransmissionType) || 'Manual',
    bodyType: (data.bodyType as BodyType) || 'SUV',
    kmDriven: Number(data.kmDriven) || 0,
    ownership: String(data.ownership ?? '1st Owner'),
    color: String(data.color ?? 'Not specified'),
    registration: String(data.registration ?? 'TS (Telangana)'),
    insurance: String(data.insurance ?? 'Comprehensive'),
    location: String(data.location ?? 'Kompally Showroom'),
    status: (data.status as VehicleStatus) || 'Available',
    featured: Boolean(data.featured),
    isSampleListing: Boolean(data.isSampleListing),
    summary: String(data.summary ?? ''),
    highlights,
    images: [
      {
        src: imageUrl,
        alt: imageAlt,
        label: 'Primary View',
      },
    ],
  };
}
