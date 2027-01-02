import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Database,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type {
  BodyType,
  FuelType,
  TransmissionType,
  Vehicle,
  VehicleStatus,
} from '../types/dealer';
import { useAuth } from '../contexts/AuthContext';
import { useAdminGate } from '../contexts/AdminGateContext';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  createEmptyDraft,
  getPrimaryImage,
  validateAdminVehicleDraft,
  vehicleToDraft,
  type AdminVehicleDraft,
  type AdminVehicleErrors,
} from '../utils/admin';
import { validateAdminSetupForm } from '../utils/adminAuth';
import { fetchVehicleGallery } from '../hooks/useInventory';
import { formatInr, formatKm, getVehicleTitle } from '../utils/inventory';
import { AdminCredentialsPanel } from './AdminCredentialsPanel';
import { AdminImageManager } from './AdminImageManager';
import { AdminTeamPanel } from './AdminTeamPanel';
import { SafeImage } from './SafeImage';

interface AdminConsoleModalProps {
  open: boolean;
  onClose: () => void;
  liveVehicles: Vehicle[];
  isUsingSampleFallback: boolean;
  onAddVehicle: (draft: AdminVehicleDraft) => Promise<string>;
  onUpdateVehicle: (vehicleId: string, draft: AdminVehicleDraft) => Promise<void>;
  onUpdateStatus: (vehicleId: string, status: VehicleStatus) => Promise<void>;
  onDeleteVehicle: (vehicleId: string) => Promise<void>;
  onSeedSamples: () => Promise<void>;
}

const FUEL_LIST: FuelType[] = ['Petrol', 'Diesel', 'CNG', 'Electric'];
const TX_LIST: TransmissionType[] = ['Automatic', 'Manual'];
const BODY_LIST: BodyType[] = ['SUV', 'MPV', 'Sedan', 'Hatchback'];
const STATUS_LIST: VehicleStatus[] = ['Available', 'Reserved', 'Sold'];

export function AdminConsoleModal({
  open,
  onClose,
  liveVehicles,
  isUsingSampleFallback,
  onAddVehicle,
  onUpdateVehicle,
  onUpdateStatus,
  onDeleteVehicle,
  onSeedSamples,
}: AdminConsoleModalProps) {
  const {
    user,
    authReady,
    isAdmin,
    adminCheckLoading,
    authError,
    signInWithGoogle,
    signInWithEmail,
    signOutAdmin,
    clearAuthError,
  } = useAuth();
  const gate = useAdminGate();

  const [tab, setTab] = useState<'list' | 'form' | 'team' | 'security'>('list');
  const [gateUsername, setGateUsername] = useState('');
  const [gatePassword, setGatePassword] = useState('');
  const [gateConfirmPassword, setGateConfirmPassword] = useState('');
  const [gateLocalError, setGateLocalError] = useState<string | null>(null);
  const [authMethod, setAuthMethod] = useState<'google' | 'email'>('google');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [signingInEmail, setSigningInEmail] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [draft, setDraft] = useState<AdminVehicleDraft>(createEmptyDraft());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<AdminVehicleErrors>({});
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loadingGallery, setLoadingGallery] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  const filteredLive = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return liveVehicles;
    return liveVehicles.filter((car) =>
      `${car.year} ${car.make} ${car.model} ${car.variant} ${car.fuel} ${car.status}`
        .toLowerCase()
        .includes(q)
    );
  }, [liveVehicles, searchQuery]);

  const availableCount = liveVehicles.filter((c) => c.status === 'Available').length;
  const soldOrReservedCount = liveVehicles.length - availableCount;

  if (!open) return null;

  function openNewForm() {
    setEditingId(null);
    setDraft(createEmptyDraft());
    setErrors({});
    setFeedback(null);
    setTab('form');
  }

  async function openEditForm(vehicle: Vehicle) {
    setEditingId(vehicle.id);
    setDraft(vehicleToDraft(vehicle));
    setErrors({});
    setFeedback(null);
    setTab('form');
    setLoadingGallery(true);
    try {
      const gallery = await fetchVehicleGallery(vehicle.id);
      if (gallery.length > 0) {
        setDraft((prev) => (prev.id === vehicle.id ? { ...prev, images: gallery } : prev));
      }
    } finally {
      setLoadingGallery(false);
    }
  }

  function updateField<K extends keyof AdminVehicleDraft>(
    key: K,
    value: AdminVehicleDraft[K]
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const validationErrors = validateAdminVehicleDraft(draft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await onUpdateVehicle(editingId, draft);
        setFeedback({ type: 'success', text: 'Vehicle updated in live inventory.' });
      } else {
        await onAddVehicle(draft);
        setFeedback({ type: 'success', text: 'New vehicle added to live inventory.' });
      }
      setEditingId(null);
      setDraft(createEmptyDraft());
      setTab('list');
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Unable to save vehicle. Check permissions.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete(vehicleId: string) {
    setBusyId(vehicleId);
    setFeedback(null);
    try {
      await onDeleteVehicle(vehicleId);
      setPendingDeleteId(null);
      setFeedback({ type: 'success', text: 'Vehicle removed from inventory.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Unable to delete vehicle.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusChange(vehicleId: string, status: VehicleStatus) {
    setBusyId(vehicleId);
    setFeedback(null);
    try {
      await onUpdateStatus(vehicleId, status);
      setFeedback({ type: 'success', text: `Listing status changed to ${status}.` });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Unable to update status.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSeedClick() {
    setSeeding(true);
    setFeedback(null);
    try {
      await onSeedSamples();
      setFeedback({
        type: 'success',
        text: 'Loaded the 3 starter cars into your live database. You can now edit or delete them.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Unable to load sample vehicles.',
      });
    } finally {
      setSeeding(false);
    }
  }

  async function handleEmailSignInSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSigningInEmail(true);
    try {
      await signInWithEmail(emailInput, passwordInput);
    } finally {
      setSigningInEmail(false);
    }
  }

  async function handleGateSetupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGateLocalError(null);
    gate.clearGateError();
    const validationErr = validateAdminSetupForm(gateUsername, gatePassword, gateConfirmPassword);
    if (validationErr) {
      setGateLocalError(validationErr);
      return;
    }
    const ok = await gate.setupAdmin(gateUsername, gatePassword);
    if (ok) {
      setGatePassword('');
      setGateConfirmPassword('');
    }
  }

  async function handleGateLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGateLocalError(null);
    gate.clearGateError();
    if (!gateUsername.trim() || !gatePassword) {
      setGateLocalError('Please enter both username and password.');
      return;
    }
    const ok = await gate.loginAdmin(gateUsername, gatePassword);
    if (ok) {
      setGatePassword('');
    }
  }

  async function handleCopyUid(uid: string) {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-console-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F12]/90 p-0 sm:p-6 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-full max-h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-[#18181D] sm:h-auto sm:max-h-[90vh] sm:rounded-2xl sm:border sm:border-[#272730]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#272730] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#E5A93C]">Car Capital · Inventory Admin</p>
            <h2
              id="admin-console-title"
              className="truncate font-display text-lg sm:text-xl font-bold text-[#F4F4F6]"
            >
              Manage Dealership Inventory
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {gate.status === 'unlocked' ? (
              <button
                type="button"
                onClick={gate.logoutAdmin}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-xs font-semibold text-[#D4D4D8] hover:border-[#3F3F4A] hover:text-[#F4F4F6]"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Lock Admin</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin console"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#272730] bg-[#0F0F12] text-[#F4F4F6] hover:border-[#3F3F4A]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          {gate.status === 'loading' ? (
            <div className="py-16 text-center text-sm text-[#A1A1AA]">
              Checking admin lock status...
            </div>
          ) : gate.status === 'unconfigured' ? (
            /* First-Run One-Time Setup Gate */
            <div className="mx-auto max-w-md py-6 sm:py-8">
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#272730] bg-[#0F0F12] text-[#E5A93C]">
                  <KeyRound className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-[#F4F4F6]">
                  Set Up Admin Login
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  Choose the username and password that will unlock the Admin Console. Once saved,
                  only this username and password can open it.
                </p>
              </div>

              {gateLocalError || gate.gateError ? (
                <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs leading-relaxed text-rose-300">
                  {gateLocalError || gate.gateError}
                </p>
              ) : null}

              <form onSubmit={handleGateSetupSubmit} noValidate className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="admin-setup-username"
                    className="mb-1 block text-xs font-medium text-[#D4D4D8]"
                  >
                    Username *
                  </label>
                  <input
                    id="admin-setup-username"
                    type="text"
                    autoComplete="username"
                    placeholder="Choose your admin username"
                    value={gateUsername}
                    onChange={(e) => setGateUsername(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-setup-password"
                    className="mb-1 block text-xs font-medium text-[#D4D4D8]"
                  >
                    Password *
                  </label>
                  <input
                    id="admin-setup-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    value={gatePassword}
                    onChange={(e) => setGatePassword(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-setup-confirm"
                    className="mb-1 block text-xs font-medium text-[#D4D4D8]"
                  >
                    Confirm Password *
                  </label>
                  <input
                    id="admin-setup-confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={gateConfirmPassword}
                    onChange={(e) => setGateConfirmPassword(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={gate.submitting}
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#E5A93C] px-6 text-sm font-semibold text-[#0F0F12] transition-colors hover:bg-[#F0B94D] disabled:opacity-60"
                >
                  {gate.submitting ? 'Saving...' : 'Save & Open Admin Console'}
                </button>

                <p className="text-[11px] leading-relaxed text-[#71717A]">
                  Your password is hashed securely on the server—never stored inside the website
                  code. Before sharing publicly, you can also pin{' '}
                  <code className="font-mono text-[#A1A1AA]">ADMIN_USERNAME</code> and{' '}
                  <code className="font-mono text-[#A1A1AA]">ADMIN_PASSWORD</code> in{' '}
                  <strong className="text-[#A1A1AA]">Settings → Secrets</strong>.
                </p>
              </form>
            </div>
          ) : gate.status === 'locked' ? (
            /* Username & Password Login Gate */
            <div className="mx-auto max-w-md py-6 sm:py-8">
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#272730] bg-[#0F0F12] text-[#E5A93C]">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-[#F4F4F6]">
                  Admin Login
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  Enter your admin username and password to manage Car Capital inventory, images,
                  and listings.
                </p>
              </div>

              {gateLocalError || gate.gateError ? (
                <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs leading-relaxed text-rose-300">
                  {gateLocalError || gate.gateError}
                </p>
              ) : null}

              <form onSubmit={handleGateLoginSubmit} noValidate className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="admin-gate-username"
                    className="mb-1 block text-xs font-medium text-[#D4D4D8]"
                  >
                    Username
                  </label>
                  <input
                    id="admin-gate-username"
                    type="text"
                    autoComplete="username"
                    placeholder="Enter username"
                    value={gateUsername}
                    onChange={(e) => setGateUsername(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-gate-password"
                    className="mb-1 block text-xs font-medium text-[#D4D4D8]"
                  >
                    Password
                  </label>
                  <input
                    id="admin-gate-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter password"
                    value={gatePassword}
                    onChange={(e) => setGatePassword(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={gate.submitting}
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#E5A93C] px-6 text-sm font-semibold text-[#0F0F12] transition-colors hover:bg-[#F0B94D] disabled:opacity-60"
                >
                  {gate.submitting ? 'Verifying...' : 'Unlock Admin Console'}
                </button>
              </form>
            </div>
          ) : (
            /* Authenticated Admin Workspace */
            <div className="space-y-6">
              {/* Summary Row + Primary Tabs */}
              <div className="flex flex-col gap-4 border-b border-[#272730] pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm tabular-nums">
                  <div>
                    <p className="text-xs text-[#A1A1AA]">Live Cars</p>
                    <p className="font-display text-2xl font-bold text-[#F4F4F6]">
                      {liveVehicles.length}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-[#272730]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#A1A1AA]">Available</p>
                    <p className="font-display text-2xl font-bold text-[#E5A93C]">
                      {availableCount}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-[#272730]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#A1A1AA]">Reserved / Sold</p>
                    <p className="font-display text-2xl font-bold text-[#D4D4D8]">
                      {soldOrReservedCount}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTab('list')}
                    aria-pressed={tab === 'list'}
                    className={`h-10 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                      tab === 'list'
                        ? 'bg-[#202027] text-[#F4F4F6] border border-[#3F3F4A]'
                        : 'text-[#A1A1AA] border border-[#272730] hover:text-[#F4F4F6]'
                    }`}
                  >
                    Inventory List
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setTab('team');
                    }}
                    aria-pressed={tab === 'team'}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                      tab === 'team'
                        ? 'bg-[#202027] text-[#F4F4F6] border border-[#3F3F4A]'
                        : 'text-[#A1A1AA] border border-[#272730] hover:text-[#F4F4F6]'
                    }`}
                  >
                    <Users className="h-4 w-4" aria-hidden="true" />
                    <span>Admins</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setTab('security');
                    }}
                    aria-pressed={tab === 'security'}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                      tab === 'security'
                        ? 'bg-[#202027] text-[#F4F4F6] border border-[#3F3F4A]'
                        : 'text-[#A1A1AA] border border-[#272730] hover:text-[#F4F4F6]'
                    }`}
                  >
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>Security</span>
                  </button>
                  <button
                    type="button"
                    onClick={openNewForm}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#E5A93C] px-4 text-sm font-semibold text-[#0F0F12] transition-colors hover:bg-[#F0B94D]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Car</span>
                  </button>
                </div>
              </div>

              {feedback ? (
                <div
                  role="status"
                  className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
                    feedback.type === 'success'
                      ? 'border-[#E5A93C]/40 bg-[#E5A93C]/10 text-[#F4F4F6]'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E5A93C]" aria-hidden="true" />
                  ) : null}
                  <span>{feedback.text}</span>
                </div>
              ) : null}

              {tab === 'security' ? (
                <AdminCredentialsPanel />
              ) : !authReady || adminCheckLoading ? (
                <div className="py-12 text-center text-sm text-[#A1A1AA]">
                  Checking cloud database connection...
                </div>
              ) : !user || !isAdmin ? (
                <div className="rounded-xl border border-[#272730] bg-[#0F0F12] p-6">
                  <div className="mx-auto max-w-md">
                    <div className="text-center">
                      <Database className="mx-auto h-6 w-6 text-[#E5A93C]" aria-hidden="true" />
                      <h3 className="mt-3 font-display text-lg font-semibold text-[#F4F4F6]">
                        Connect Cloud Database to Save Changes
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                        Admin Console unlocked for{' '}
                        <span className="font-medium text-[#F4F4F6]">{gate.activeUsername}</span>.
                        To add, edit, or delete vehicles in the live Firestore database, verify your
                        database permission below.
                      </p>
                    </div>

                    {user && !isAdmin ? (
                      <div className="mt-5 space-y-4">
                        <div className="rounded-lg border border-[#272730] bg-[#18181D] p-3.5 text-left">
                          <p className="text-xs text-[#A1A1AA]">
                            Connected account:{' '}
                            <span className="font-medium text-[#F4F4F6]">{user.email}</span>
                          </p>
                          <p className="mt-1.5 text-[11px] text-[#71717A]">
                            {user.emailVerified
                              ? 'This account is not yet authorized to edit the cloud database.'
                              : 'Verify this email address first before enabling database writes.'}
                          </p>
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <code className="truncate font-mono text-xs text-[#F4F4F6]">
                              {user.uid}
                            </code>
                            <button
                              type="button"
                              onClick={() => handleCopyUid(user.uid)}
                              className="inline-flex h-8 shrink-0 items-center gap-1 rounded border border-[#272730] bg-[#0F0F12] px-2.5 text-xs font-medium text-[#D4D4D8] hover:border-[#E5A93C] hover:text-[#E5A93C]"
                            >
                              {copiedUid ? (
                                <>
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Copy UID</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={signOutAdmin}
                          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#272730] bg-[#18181D] px-4 text-xs font-semibold text-[#F4F4F6] hover:border-[#3F3F4A]"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Switch Cloud Account</span>
                        </button>
                      </div>
                    ) : (
                      <div className="mt-5">
                        <div
                          className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#272730] bg-[#18181D] p-1"
                          role="tablist"
                          aria-label="Cloud database sign-in method"
                        >
                          <button
                            type="button"
                            role="tab"
                            aria-selected={authMethod === 'google'}
                            onClick={() => {
                              setAuthMethod('google');
                              clearAuthError();
                            }}
                            className={`h-8 rounded-md text-xs font-semibold transition-colors ${
                              authMethod === 'google'
                                ? 'bg-[#E5A93C] text-[#0F0F12]'
                                : 'text-[#A1A1AA] hover:text-[#F4F4F6]'
                            }`}
                          >
                            Google Account
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={authMethod === 'email'}
                            onClick={() => {
                              setAuthMethod('email');
                              clearAuthError();
                            }}
                            className={`h-8 rounded-md text-xs font-semibold transition-colors ${
                              authMethod === 'email'
                                ? 'bg-[#E5A93C] text-[#0F0F12]'
                                : 'text-[#A1A1AA] hover:text-[#F4F4F6]'
                            }`}
                          >
                            Email &amp; Password
                          </button>
                        </div>

                        {authError ? (
                          <p className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                            {authError}
                          </p>
                        ) : null}

                        {authMethod === 'google' ? (
                          <button
                            type="button"
                            onClick={signInWithGoogle}
                            className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#E5A93C] px-5 text-sm font-semibold text-[#0F0F12] hover:bg-[#F0B94D]"
                          >
                            Connect with Google
                          </button>
                        ) : (
                          <form onSubmit={handleEmailSignInSubmit} noValidate className="mt-4 space-y-3">
                            <input
                              type="email"
                              autoComplete="username"
                              placeholder="Authorized email address"
                              value={emailInput}
                              onChange={(e) => setEmailInput(e.target.value)}
                              className="h-10 w-full rounded-lg border border-[#272730] bg-[#18181D] px-3 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none"
                            />
                            <input
                              type="password"
                              autoComplete="current-password"
                              placeholder="Database account password"
                              value={passwordInput}
                              onChange={(e) => setPasswordInput(e.target.value)}
                              className="h-10 w-full rounded-lg border border-[#272730] bg-[#18181D] px-3 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none"
                            />
                            <button
                              type="submit"
                              disabled={signingInEmail}
                              className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#E5A93C] px-5 text-sm font-semibold text-[#0F0F12] hover:bg-[#F0B94D] disabled:opacity-60"
                            >
                              {signingInEmail ? 'Connecting...' : 'Connect Database'}
                            </button>
                          </form>
                        )}
                        <p className="mt-3 text-center text-[11px] text-[#71717A]">
                          Cloud writes require owner authorization ({BOOTSTRAPPED_ADMIN_EMAIL} or an
                          admin listed in the Admins tab).
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : tab === 'team' ? (
                <AdminTeamPanel />
              ) : tab === 'list' ? (
                <div className="space-y-4">
                  {/* Search inside Admin List */}
                  {liveVehicles.length > 0 ? (
                    <div className="relative">
                      <label htmlFor="admin-search" className="sr-only">
                        Search live inventory
                      </label>
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                        aria-hidden="true"
                      />
                      <input
                        id="admin-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by make, model, year, or status..."
                        className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] pl-10 pr-4 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                      />
                    </div>
                  ) : null}

                  {isUsingSampleFallback ? (
                    <div className="rounded-xl border border-[#272730] bg-[#0F0F12] p-6 text-center">
                      <Database
                        className="mx-auto h-6 w-6 text-[#E5A93C]"
                        aria-hidden="true"
                      />
                      <h3 className="mt-3 font-display text-lg font-semibold text-[#F4F4F6]">
                        Your Cloud Database Is Empty
                      </h3>
                      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#A1A1AA]">
                        Visitors currently see the 3 starter preview cars. Click below to
                        import those 3 sample listings into Firestore so you can edit or
                        delete them, or click <strong>Add Car</strong> to create a fresh
                        listing.
                      </p>
                      <div className="mt-5 flex flex-wrap justify-center gap-3">
                        <button
                          type="button"
                          disabled={seeding}
                          onClick={handleSeedClick}
                          className="inline-flex h-10 items-center justify-center rounded-lg border border-[#3F3F4A] bg-[#18181D] px-4 text-sm font-semibold text-[#F4F4F6] hover:border-[#E5A93C] disabled:opacity-50"
                        >
                          {seeding ? 'Importing...' : 'Load 3 Sample Cars'}
                        </button>
                        <button
                          type="button"
                          onClick={openNewForm}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#E5A93C] px-4 text-sm font-semibold text-[#0F0F12] hover:bg-[#F0B94D]"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>Add First Car</span>
                        </button>
                      </div>
                    </div>
                  ) : filteredLive.length === 0 ? (
                    <div className="rounded-xl border border-[#272730] bg-[#0F0F12] p-8 text-center text-sm text-[#A1A1AA]">
                      No cars match &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#272730] rounded-xl border border-[#272730] bg-[#0F0F12]">
                      {filteredLive.map((car) => {
                        const title = getVehicleTitle(car);
                        const isConfirming = pendingDeleteId === car.id;
                        const isBusy = busyId === car.id;

                        return (
                          <div
                            key={car.id}
                            className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-[#18181D]">
                                <SafeImage
                                  src={car.images[0]?.src ?? ''}
                                  alt={title}
                                  fallbackLabel={car.make}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-display text-sm sm:text-base font-semibold text-[#F4F4F6]">
                                  {title}
                                </p>
                                <p className="mt-0.5 text-xs text-[#A1A1AA] tabular-nums">
                                  {formatInr(car.priceInr)} · {car.fuel} · {car.transmission} ·{' '}
                                  {formatKm(car.kmDriven)}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <label className="sr-only" htmlFor={`status-${car.id}`}>
                                Status for {title}
                              </label>
                              <select
                                id={`status-${car.id}`}
                                disabled={isBusy}
                                value={car.status}
                                onChange={(e) =>
                                  handleStatusChange(car.id, e.target.value as VehicleStatus)
                                }
                                className="h-9 rounded-lg border border-[#272730] bg-[#18181D] px-2.5 text-xs font-medium text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                              >
                                {STATUS_LIST.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => openEditForm(car)}
                                aria-label={`Edit ${title}`}
                                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#272730] bg-[#18181D] px-3 text-xs font-medium text-[#D4D4D8] hover:border-[#3F3F4A] hover:text-[#F4F4F6]"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </button>

                              {isConfirming ? (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleConfirmDelete(car.id)}
                                    className="inline-flex h-9 items-center rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                                  >
                                    {isBusy ? 'Deleting...' : 'Confirm Delete'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPendingDeleteId(null)}
                                    className="inline-flex h-9 items-center rounded-lg border border-[#272730] bg-[#18181D] px-2.5 text-xs text-[#A1A1AA] hover:text-[#F4F4F6]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setPendingDeleteId(car.id)}
                                  aria-label={`Delete ${title}`}
                                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                /* Add / Edit Vehicle Form */
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-[#F4F4F6]">
                      {editingId ? 'Edit Vehicle Listing' : 'Add New Vehicle'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('list');
                        setEditingId(null);
                      }}
                      className="text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F6]"
                    >
                      Back to list
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label htmlFor="admin-year" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Year *
                      </label>
                      <input
                        id="admin-year"
                        type="number"
                        value={draft.year}
                        onChange={(e) => updateField('year', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] tabular-nums focus:border-[#E5A93C] focus:outline-none"
                      />
                      {errors.year ? <p className="mt-1 text-xs text-rose-400">{errors.year}</p> : null}
                    </div>

                    <div>
                      <label htmlFor="admin-make" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Make *
                      </label>
                      <input
                        id="admin-make"
                        type="text"
                        placeholder="Hyundai"
                        value={draft.make}
                        onChange={(e) => updateField('make', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                      {errors.make ? <p className="mt-1 text-xs text-rose-400">{errors.make}</p> : null}
                    </div>

                    <div>
                      <label htmlFor="admin-model" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Model *
                      </label>
                      <input
                        id="admin-model"
                        type="text"
                        placeholder="Creta"
                        value={draft.model}
                        onChange={(e) => updateField('model', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                      {errors.model ? <p className="mt-1 text-xs text-rose-400">{errors.model}</p> : null}
                    </div>

                    <div>
                      <label htmlFor="admin-variant" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Variant
                      </label>
                      <input
                        id="admin-variant"
                        type="text"
                        placeholder="SX (O)"
                        value={draft.variant}
                        onChange={(e) => updateField('variant', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                      {errors.variant ? <p className="mt-1 text-xs text-rose-400">{errors.variant}</p> : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label htmlFor="admin-price" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Price (₹ INR) *
                      </label>
                      <input
                        id="admin-price"
                        type="number"
                        placeholder="1485000"
                        value={draft.priceInr}
                        onChange={(e) => updateField('priceInr', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] tabular-nums focus:border-[#E5A93C] focus:outline-none"
                      />
                      {errors.priceInr ? (
                        <p className="mt-1 text-xs text-rose-400">{errors.priceInr}</p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="admin-km" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        KM Driven *
                      </label>
                      <input
                        id="admin-km"
                        type="number"
                        placeholder="28000"
                        value={draft.kmDriven}
                        onChange={(e) => updateField('kmDriven', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] tabular-nums focus:border-[#E5A93C] focus:outline-none"
                      />
                      {errors.kmDriven ? (
                        <p className="mt-1 text-xs text-rose-400">{errors.kmDriven}</p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="admin-fuel" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Fuel *
                      </label>
                      <select
                        id="admin-fuel"
                        value={draft.fuel}
                        onChange={(e) => updateField('fuel', e.target.value as FuelType)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      >
                        {FUEL_LIST.map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="admin-tx" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Transmission *
                      </label>
                      <select
                        id="admin-tx"
                        value={draft.transmission}
                        onChange={(e) => updateField('transmission', e.target.value as TransmissionType)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      >
                        {TX_LIST.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label htmlFor="admin-body" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Body Type *
                      </label>
                      <select
                        id="admin-body"
                        value={draft.bodyType}
                        onChange={(e) => updateField('bodyType', e.target.value as BodyType)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      >
                        {BODY_LIST.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="admin-color" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Color *
                      </label>
                      <input
                        id="admin-color"
                        type="text"
                        placeholder="Titan Grey"
                        value={draft.color}
                        onChange={(e) => updateField('color', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                      {errors.color ? <p className="mt-1 text-xs text-rose-400">{errors.color}</p> : null}
                    </div>

                    <div>
                      <label htmlFor="admin-owner" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Ownership *
                      </label>
                      <input
                        id="admin-owner"
                        type="text"
                        value={draft.ownership}
                        onChange={(e) => updateField('ownership', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                      {errors.ownership ? <p className="mt-1 text-xs text-rose-400">{errors.ownership}</p> : null}
                    </div>

                    <div>
                      <label htmlFor="admin-status" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Status *
                      </label>
                      <select
                        id="admin-status"
                        value={draft.status}
                        onChange={(e) => updateField('status', e.target.value as VehicleStatus)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      >
                        {STATUS_LIST.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="admin-reg" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Registration *
                      </label>
                      <input
                        id="admin-reg"
                        type="text"
                        value={draft.registration}
                        onChange={(e) => updateField('registration', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-insurance" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Insurance *
                      </label>
                      <input
                        id="admin-insurance"
                        type="text"
                        value={draft.insurance}
                        onChange={(e) => updateField('insurance', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-location" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Location *
                      </label>
                      <input
                        id="admin-location"
                        type="text"
                        value={draft.location}
                        onChange={(e) => updateField('location', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Multi-Photo Uploader & Gallery Manager */}
                  <AdminImageManager
                    images={draft.images}
                    onChange={(nextImages) => updateField('images', nextImages)}
                    error={errors.images || errors.imageUrl}
                    loadingExisting={loadingGallery}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="admin-summary" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Short Overview (max 600 chars)
                      </label>
                      <textarea
                        id="admin-summary"
                        rows={3}
                        value={draft.summary}
                        onChange={(e) => updateField('summary', e.target.value)}
                        className="w-full rounded-lg border border-[#272730] bg-[#0F0F12] p-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                      {errors.summary ? (
                        <p className="mt-1 text-xs text-rose-400">{errors.summary}</p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="admin-highlights" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
                        Feature Highlights (one per line, max 12)
                      </label>
                      <textarea
                        id="admin-highlights"
                        rows={3}
                        placeholder="Sunroof&#10;Rear camera&#10;Cruise control"
                        value={draft.highlightsText}
                        onChange={(e) => updateField('highlightsText', e.target.value)}
                        className="w-full rounded-lg border border-[#272730] bg-[#0F0F12] p-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-sm text-[#D4D4D8]">
                    <input
                      type="checkbox"
                      checked={draft.featured}
                      onChange={(e) => updateField('featured', e.target.checked)}
                      className="h-4 w-4 rounded border-[#3F3F4A] bg-[#0F0F12] accent-[#E5A93C]"
                    />
                    <span>Feature this vehicle first in default inventory order</span>
                  </label>

                  {/* Live Car Card Preview */}
                  <div className="rounded-xl border border-[#272730] bg-[#0F0F12]/70 p-4">
                    <p className="mb-3 text-xs font-medium text-[#A1A1AA]">
                      Live Public Card Preview
                    </p>
                    <div className="flex max-w-md items-center gap-4 overflow-hidden rounded-xl border border-[#272730] bg-[#18181D] p-3">
                      <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-[#0F0F12]">
                        <SafeImage
                          src={getPrimaryImage(draft.images)?.src ?? ''}
                          alt="Live vehicle card preview"
                          fallbackLabel={draft.make || 'Car'}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#A1A1AA] tabular-nums">
                          {draft.year || 'Year'} · {draft.bodyType} · {draft.ownership || 'Owner'}
                        </p>
                        <p className="truncate font-display text-sm font-bold text-[#F4F4F6]">
                          {[draft.make, draft.model, draft.variant].filter(Boolean).join(' ') ||
                            'Make Model Variant'}
                        </p>
                        <p className="mt-0.5 font-display text-base font-bold text-[#E5A93C] tabular-nums">
                          {Number(draft.priceInr) > 0
                            ? formatInr(Number(draft.priceInr))
                            : '₹0'}
                        </p>
                        <p className="text-[11px] text-[#A1A1AA] tabular-nums">
                          {draft.fuel} · {draft.transmission} ·{' '}
                          {Number(draft.kmDriven) >= 0 && draft.kmDriven.trim() !== ''
                            ? formatKm(Number(draft.kmDriven))
                            : '0 km'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-[#272730] pt-4">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-[#E5A93C] px-6 text-sm font-semibold text-[#0F0F12] hover:bg-[#F0B94D] disabled:opacity-60"
                    >
                      {saving
                        ? 'Saving...'
                        : editingId
                          ? 'Save Vehicle Changes'
                          : 'Add Vehicle to Inventory'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('list');
                        setEditingId(null);
                      }}
                      className="inline-flex h-11 items-center justify-center rounded-lg border border-[#272730] bg-[#0F0F12] px-5 text-sm font-semibold text-[#D4D4D8] hover:text-[#F4F4F6]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
