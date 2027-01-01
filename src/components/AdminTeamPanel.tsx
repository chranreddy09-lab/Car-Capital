import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { CheckCircle2, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../utils/admin';

interface AdminRecord {
  uid: string;
  email: string;
  role: string;
  grantedBy: string;
}

const ADMINS_PATH = 'admins';

export function AdminTeamPanel() {
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uidInput, setUidInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingDeleteUid, setPendingDeleteUid] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, ADMINS_PATH),
        where('role', '==', 'admin'),
        limit(50)
      );
      const snap = await getDocs(q);
      setRecords(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            uid: d.id,
            email: String(data.email ?? ''),
            role: String(data.role ?? 'admin'),
            grantedBy: String(data.grantedBy ?? ''),
          };
        })
      );
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, ADMINS_PATH);
      } catch {
        setFeedback({
          type: 'error',
          text: 'Unable to load additional admin records right now.',
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  async function handleGrantAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const uid = uidInput.trim();
    const email = emailInput.trim().toLowerCase();
    const currentUid = auth.currentUser?.uid;

    if (!currentUid) {
      setFeedback({ type: 'error', text: 'Sign in as an admin first.' });
      return;
    }
    if (!/^[a-zA-Z0-9_\-]{2,100}$/.test(uid)) {
      setFeedback({
        type: 'error',
        text: 'Enter a valid Firebase User ID (UID) (letters, numbers, dashes, or underscores).',
      });
      return;
    }
    if (email.length < 5 || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFeedback({
        type: 'error',
        text: 'Enter a valid email address between 5 and 120 characters.',
      });
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, ADMINS_PATH, uid), {
        email,
        role: 'admin',
        grantedBy: currentUid,
        createdAt: serverTimestamp(),
      });
      setUidInput('');
      setEmailInput('');
      setFeedback({ type: 'success', text: `Admin access granted to ${email}.` });
      await loadAdmins();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, `${ADMINS_PATH}/${uid}`);
      } catch {
        setFeedback({
          type: 'error',
          text: 'Could not save admin record. Verify your permissions and try again.',
        });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveAdmin(uid: string) {
    setFeedback(null);
    try {
      await deleteDoc(doc(db, ADMINS_PATH, uid));
      setPendingDeleteUid(null);
      setFeedback({ type: 'success', text: 'Admin access removed.' });
      await loadAdmins();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `${ADMINS_PATH}/${uid}`);
      } catch {
        setFeedback({ type: 'error', text: 'Unable to remove this admin record.' });
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#272730] bg-[#0F0F12] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5A93C]/30 bg-[#E5A93C]/10 text-[#E5A93C]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
              Primary Dealership Owner
            </h3>
            <p className="mt-0.5 text-xs text-[#A1A1AA] break-all">
              {BOOTSTRAPPED_ADMIN_EMAIL} · Always authorized via verified Google Sign-In.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleGrantAdmin}
        noValidate
        className="space-y-4 rounded-xl border border-[#272730] bg-[#0F0F12] p-5"
      >
        <div>
          <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
            Add Another Staff Admin
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
            Ask your staff member to sign in once via Google (or Email &amp; Password if enabled in
            your Firebase Console), then copy their User ID (UID) from the Access Restricted screen
            and enter it below.
          </p>
        </div>

        {feedback ? (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="admin-team-uid" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
              Staff Firebase UID *
            </label>
            <input
              id="admin-team-uid"
              type="text"
              placeholder="Paste user UID"
              value={uidInput}
              onChange={(e) => setUidInput(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#272730] bg-[#18181D] px-3 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-team-email" className="mb-1 block text-xs font-medium text-[#D4D4D8]">
              Staff Email Address *
            </label>
            <input
              id="admin-team-email"
              type="email"
              placeholder="staff@carcapital.in"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#272730] bg-[#18181D] px-3 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#E5A93C] px-4 text-xs font-semibold text-[#0F0F12] transition-colors hover:bg-[#F0B94D] disabled:opacity-60"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? 'Granting Access...' : 'Grant Admin Access'}</span>
        </button>
      </form>

      <div className="rounded-xl border border-[#272730] bg-[#0F0F12]">
        <div className="border-b border-[#272730] px-5 py-3">
          <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
            Additional Authorized Admins
          </h3>
        </div>

        {loading ? (
          <p className="px-5 py-6 text-xs text-[#A1A1AA]">Loading admin accounts...</p>
        ) : records.length === 0 ? (
          <p className="px-5 py-6 text-xs text-[#A1A1AA]">
            No extra staff admins added yet. Only {BOOTSTRAPPED_ADMIN_EMAIL} currently has access.
          </p>
        ) : (
          <div className="divide-y divide-[#272730]">
            {records.map((rec) => {
              const confirming = pendingDeleteUid === rec.uid;
              return (
                <div
                  key={rec.uid}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F4F4F6]">{rec.email}</p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-[#71717A]">
                      UID: {rec.uid}
                    </p>
                  </div>

                  {confirming ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRemoveAdmin(rec.uid)}
                        className="inline-flex h-8 items-center rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-500"
                      >
                        Confirm Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteUid(null)}
                        className="inline-flex h-8 items-center rounded-lg border border-[#272730] bg-[#18181D] px-2.5 text-xs text-[#A1A1AA] hover:text-[#F4F4F6]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingDeleteUid(rec.uid)}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
