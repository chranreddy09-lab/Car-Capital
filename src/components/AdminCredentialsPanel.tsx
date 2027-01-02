import { useState, type FormEvent } from 'react';
import { CheckCircle2, KeyRound, Lock } from 'lucide-react';
import { useAdminGate } from '../contexts/AdminGateContext';
import { validateAdminSetupForm } from '../utils/adminAuth';

export function AdminCredentialsPanel() {
  const { activeUsername, source, updateCredentials } = useAdminGate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(activeUsername ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!currentPassword) {
      setFeedback({ type: 'error', text: 'Enter your current password to confirm this change.' });
      return;
    }

    const validationError = validateAdminSetupForm(newUsername, newPassword, confirmPassword);
    if (validationError) {
      setFeedback({ type: 'error', text: validationError });
      return;
    }

    setSaving(true);
    try {
      const result = await updateCredentials(currentPassword, newUsername, newPassword);
      setFeedback({ type: result.ok ? 'success' : 'error', text: result.message });
      if (result.ok) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#E4E4E7] bg-white p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-sm font-semibold text-[#111114]">
              Admin Console Lock
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
              Currently unlocked for username{' '}
              <span className="font-medium text-[#111114]">{activeUsername}</span>. Signing in with
              your email address alone cannot open this panel—only this username and password unlock
              it.
            </p>
          </div>
        </div>
      </div>

      {source === 'env' ? (
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-5 text-xs leading-relaxed text-[#52525B]">
          Your admin username and password are managed through server Secrets (
          <code className="font-mono text-[#111114]">ADMIN_USERNAME</code> and{' '}
          <code className="font-mono text-[#111114]">ADMIN_PASSWORD</code>). Update them anytime in{' '}
          <strong className="text-[#111114]">Settings → Secrets</strong>.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-xl border border-[#E4E4E7] bg-white p-5"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-[#111114]">
              Change Admin Username &amp; Password
            </h3>
          </div>

          {feedback ? (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                feedback.type === 'success'
                  ? 'border-[#FDBA74] bg-[#FFF7ED] text-[#111114]'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C2410C]" aria-hidden="true" />
              ) : null}
              <span>{feedback.text}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cred-current-password"
                className="mb-1 block text-xs font-medium text-[#27272A]"
              >
                Current Password *
              </label>
              <input
                id="cred-current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-3 text-sm text-[#111114] focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cred-new-username"
                className="mb-1 block text-xs font-medium text-[#27272A]"
              >
                New Username *
              </label>
              <input
                id="cred-new-username"
                type="text"
                autoComplete="username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-3 text-sm text-[#111114] focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cred-new-password"
                className="mb-1 block text-xs font-medium text-[#27272A]"
              >
                New Password *
              </label>
              <input
                id="cred-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-3 text-sm text-[#111114] focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cred-confirm-password"
                className="mb-1 block text-xs font-medium text-[#27272A]"
              >
                Confirm New Password *
              </label>
              <input
                id="cred-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-3 text-sm text-[#111114] focus:border-[#EA580C] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#EA580C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#C2410C] disabled:opacity-60"
          >
            {saving ? 'Updating...' : 'Save New Username & Password'}
          </button>

          <p className="text-[11px] leading-relaxed text-[#63636B]">
            Passwords are hashed securely on the server and never stored in browser code. For
            permanent cloud hosting, you can also set{' '}
            <code className="font-mono text-[#52525B]">ADMIN_USERNAME</code> and{' '}
            <code className="font-mono text-[#52525B]">ADMIN_PASSWORD</code> in{' '}
            <strong className="text-[#52525B]">Settings → Secrets</strong>.
          </p>
        </form>
      )}
    </div>
  );
}
