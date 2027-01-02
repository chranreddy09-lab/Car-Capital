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
      <div className="rounded-xl border border-[#272730] bg-[#0F0F12] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5A93C]/30 bg-[#E5A93C]/10 text-[#E5A93C]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
              Admin Console Lock
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
              Currently unlocked for username{' '}
              <span className="font-medium text-[#F4F4F6]">{activeUsername}</span>. Signing in with
              your email address alone cannot open this panel—only this username and password unlock
              it.
            </p>
          </div>
        </div>
      </div>

      {source === 'env' ? (
        <div className="rounded-xl border border-[#272730] bg-[#0F0F12] p-5 text-xs leading-relaxed text-[#A1A1AA]">
          Your admin username and password are managed through server Secrets (
          <code className="font-mono text-[#F4F4F6]">ADMIN_USERNAME</code> and{' '}
          <code className="font-mono text-[#F4F4F6]">ADMIN_PASSWORD</code>). Update them anytime in{' '}
          <strong className="text-[#F4F4F6]">Settings → Secrets</strong>.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-xl border border-[#272730] bg-[#0F0F12] p-5"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
              Change Admin Username &amp; Password
            </h3>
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
              <label
                htmlFor="cred-current-password"
                className="mb-1 block text-xs font-medium text-[#D4D4D8]"
              >
                Current Password *
              </label>
              <input
                id="cred-current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#272730] bg-[#18181D] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cred-new-username"
                className="mb-1 block text-xs font-medium text-[#D4D4D8]"
              >
                New Username *
              </label>
              <input
                id="cred-new-username"
                type="text"
                autoComplete="username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#272730] bg-[#18181D] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cred-new-password"
                className="mb-1 block text-xs font-medium text-[#D4D4D8]"
              >
                New Password *
              </label>
              <input
                id="cred-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#272730] bg-[#18181D] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cred-confirm-password"
                className="mb-1 block text-xs font-medium text-[#D4D4D8]"
              >
                Confirm New Password *
              </label>
              <input
                id="cred-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#272730] bg-[#18181D] px-3 text-sm text-[#F4F4F6] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#E5A93C] px-4 text-xs font-semibold text-[#0F0F12] transition-colors hover:bg-[#F0B94D] disabled:opacity-60"
          >
            {saving ? 'Updating...' : 'Save New Username & Password'}
          </button>

          <p className="text-[11px] leading-relaxed text-[#71717A]">
            Passwords are hashed securely on the server and never stored in browser code. For
            permanent cloud hosting, you can also set{' '}
            <code className="font-mono text-[#A1A1AA]">ADMIN_USERNAME</code> and{' '}
            <code className="font-mono text-[#A1A1AA]">ADMIN_PASSWORD</code> in{' '}
            <strong className="text-[#A1A1AA]">Settings → Secrets</strong>.
          </p>
        </form>
      )}
    </div>
  );
}
