import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type AdminGateStatus = 'loading' | 'unconfigured' | 'locked' | 'unlocked';
export type AdminCredentialSource = 'env' | 'claimed' | 'unconfigured';

interface AdminGateContextValue {
  status: AdminGateStatus;
  source: AdminCredentialSource;
  activeUsername: string | null;
  gateError: string | null;
  submitting: boolean;
  refreshStatus: () => Promise<void>;
  setupAdmin: (username: string, password: string) => Promise<boolean>;
  loginAdmin: (username: string, password: string) => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  updateCredentials: (
    currentPassword: string,
    newUsername: string,
    newPassword: string
  ) => Promise<{ ok: boolean; message: string }>;
  clearGateError: () => void;
}

const AdminGateContext = createContext<AdminGateContextValue | null>(null);

async function parseJsonSafe(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function AdminGateProvider({ children }: { children: ReactNode }) {
  // Session token is kept strictly in React memory (never localStorage/sessionStorage).
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<AdminGateStatus>('loading');
  const [source, setSource] = useState<AdminCredentialSource>('unconfigured');
  const [activeUsername, setActiveUsername] = useState<string | null>(null);
  const [gateError, setGateError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchStatus = useCallback(async (currentToken: string | null) => {
    try {
      const headers: Record<string, string> = {};
      if (currentToken) {
        headers.Authorization = `Bearer ${currentToken}`;
      }
      const res = await fetch('/api/admin/status', {
        method: 'GET',
        headers,
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error('Unable to check admin lock status.');
      }
      const data = await parseJsonSafe(res);
      const nextSource =
        data.source === 'env' || data.source === 'claimed' ? data.source : 'unconfigured';
      const configured = Boolean(data.configured);
      const authenticated = Boolean(data.authenticated);

      setSource(nextSource);
      if (!configured) {
        setToken(null);
        setActiveUsername(null);
        setStatus('unconfigured');
      } else if (authenticated && typeof data.username === 'string') {
        setActiveUsername(data.username);
        setStatus('unlocked');
      } else {
        setToken(null);
        setActiveUsername(null);
        setStatus('locked');
      }
    } catch {
      setStatus('locked');
      setGateError('Unable to reach the admin authentication server. Please try again.');
    }
  }, []);

  useEffect(() => {
    void fetchStatus(null);
  }, [fetchStatus]);

  const refreshStatus = useCallback(async () => {
    await fetchStatus(token);
  }, [fetchStatus, token]);

  const setupAdmin = useCallback(async (username: string, password: string): Promise<boolean> => {
    setGateError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        setGateError(
          typeof data.error === 'string'
            ? data.error
            : 'Unable to save admin credentials. Please check your inputs.'
        );
        if (res.status === 409) {
          setStatus('locked');
        }
        return false;
      }
      if (typeof data.token === 'string' && typeof data.username === 'string') {
        setToken(data.token);
        setActiveUsername(data.username);
        setSource('claimed');
        setStatus('unlocked');
        return true;
      }
      setGateError('Unexpected server response during setup.');
      return false;
    } catch {
      setGateError('Network error while saving admin credentials.');
      return false;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const loginAdmin = useCallback(async (username: string, password: string): Promise<boolean> => {
    setGateError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        setGateError(
          typeof data.error === 'string' ? data.error : 'Incorrect username or password.'
        );
        if (res.status === 409) {
          setSource('unconfigured');
          setStatus('unconfigured');
        }
        return false;
      }
      if (typeof data.token === 'string' && typeof data.username === 'string') {
        setToken(data.token);
        setActiveUsername(data.username);
        setSource(data.source === 'env' ? 'env' : 'claimed');
        setStatus('unlocked');
        return true;
      }
      setGateError('Unexpected server response during sign-in.');
      return false;
    } catch {
      setGateError('Network error while signing in.');
      return false;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    const activeToken = token;
    setToken(null);
    setActiveUsername(null);
    setGateError(null);
    setStatus((prev) => (prev === 'unconfigured' ? 'unconfigured' : 'locked'));
    if (activeToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${activeToken}` },
        });
      } catch {
        // Session cleared locally even if network fails
      }
    }
  }, [token]);

  const updateCredentials = useCallback(
    async (
      currentPassword: string,
      newUsername: string,
      newPassword: string
    ): Promise<{ ok: boolean; message: string }> => {
      if (!token) {
        return { ok: false, message: 'Admin session expired. Please sign in again.' };
      }
      try {
        const res = await fetch('/api/admin/credentials', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword,
            newUsername: newUsername.trim(),
            newPassword,
          }),
        });
        const data = await parseJsonSafe(res);
        if (!res.ok) {
          if (res.status === 401 && data.error === 'Admin session required. Please sign in again.') {
            setToken(null);
            setActiveUsername(null);
            setStatus('locked');
          }
          return {
            ok: false,
            message:
              typeof data.error === 'string'
                ? data.error
                : 'Unable to update admin username and password.',
          };
        }
        if (typeof data.token === 'string' && typeof data.username === 'string') {
          setToken(data.token);
          setActiveUsername(data.username);
        }
        return { ok: true, message: 'Admin username and password updated securely.' };
      } catch {
        return { ok: false, message: 'Network error while updating credentials.' };
      }
    },
    [token]
  );

  return (
    <AdminGateContext.Provider
      value={{
        status,
        source,
        activeUsername,
        gateError,
        submitting,
        refreshStatus,
        setupAdmin,
        loginAdmin,
        logoutAdmin,
        updateCredentials,
        clearGateError: () => setGateError(null),
      }}
    >
      {children}
    </AdminGateContext.Provider>
  );
}

export function useAdminGate(): AdminGateContextValue {
  const ctx = useContext(AdminGateContext);
  if (!ctx) {
    throw new Error('useAdminGate must be used inside AdminGateProvider');
  }
  return ctx;
}
