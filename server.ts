import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Server-only credential store for one-time first-run claim when env secrets are unset.
// Never holds plaintext passwords — stores only a salted scrypt hash in a gitignored directory.
const ADMIN_DATA_DIR = path.resolve(process.cwd(), '.admin-data');
const ADMIN_CREDS_FILE = path.join(ADMIN_DATA_DIR, 'admin-credentials.json');

interface StoredCredentials {
  usernameHash: string;
  usernameDisplay: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface SessionRecord {
  username: string;
  expiresAt: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const RATE_LIMIT_WINDOW_MS = 1000 * 60 * 15; // 15 minutes
const MAX_FAILED_ATTEMPTS = 8;

const sessions = new Map<string, SessionRecord>();
const loginFailures = new Map<string, RateLimitEntry>();

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function safeEqualUtf8Hash(a: string, b: string): boolean {
  return safeEqualHex(sha256Hex(a), sha256Hex(b));
}

function getEnvCredentials(): { username: string; password: string } | null {
  const username = (process.env.ADMIN_USERNAME ?? '').trim();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (username.length > 0 && password.length > 0) {
    return { username, password };
  }
  return null;
}

function readClaimedCredentials(): StoredCredentials | null {
  try {
    const resolved = path.resolve(ADMIN_CREDS_FILE);
    if (!resolved.startsWith(ADMIN_DATA_DIR + path.sep)) return null;
    if (!fs.existsSync(resolved)) return null;
    const raw = fs.readFileSync(resolved, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredCredentials>;
    if (
      typeof parsed.usernameHash === 'string' &&
      typeof parsed.usernameDisplay === 'string' &&
      typeof parsed.passwordSalt === 'string' &&
      typeof parsed.passwordHash === 'string' &&
      typeof parsed.createdAt === 'string'
    ) {
      return parsed as StoredCredentials;
    }
    return null;
  } catch {
    return null;
  }
}

function writeClaimedCredentials(username: string, password: string): StoredCredentials {
  fs.mkdirSync(ADMIN_DATA_DIR, { recursive: true, mode: 0o700 });
  const resolved = path.resolve(ADMIN_CREDS_FILE);
  if (!resolved.startsWith(ADMIN_DATA_DIR + path.sep)) {
    throw new Error('Invalid credential storage path');
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const record: StoredCredentials = {
    usernameHash: sha256Hex(username),
    usernameDisplay: username,
    passwordSalt: salt,
    passwordHash: hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(resolved, JSON.stringify(record, null, 2), { mode: 0o600 });
  return record;
}

function validateUsername(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length < 4 || trimmed.length > 40) return null;
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) return null;
  return trimmed;
}

function validatePassword(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (value.length < 6 || value.length > 128) return null;
  return value;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function getActiveSession(req: Request): { token: string; session: SessionRecord } | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return { token, session };
}

function createSession(username: string): { token: string; expiresAt: number } {
  // Periodic pruning of expired sessions
  const now = Date.now();
  for (const [key, rec] of sessions.entries()) {
    if (now > rec.expiresAt) sessions.delete(key);
  }
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = now + SESSION_TTL_MS;
  sessions.set(token, { username, expiresAt });
  return { token, expiresAt };
}

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const entry = loginFailures.get(clientKey);
  if (!entry) return false;
  if (now > entry.resetAt) {
    loginFailures.delete(clientKey);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedLogin(clientKey: string): void {
  const now = Date.now();
  const entry = loginFailures.get(clientKey);
  if (!entry || now > entry.resetAt) {
    loginFailures.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function verifyCredentials(
  username: string,
  password: string
): { valid: boolean; source: 'env' | 'claimed' | 'unconfigured'; displayUsername: string } {
  const envCreds = getEnvCredentials();
  if (envCreds) {
    const userMatch = safeEqualUtf8Hash(username, envCreds.username);
    const passMatch = safeEqualUtf8Hash(password, envCreds.password);
    return {
      valid: userMatch && passMatch,
      source: 'env',
      displayUsername: envCreds.username,
    };
  }

  const claimed = readClaimedCredentials();
  if (claimed) {
    const userMatch = safeEqualHex(sha256Hex(username), claimed.usernameHash);
    const passMatch = safeEqualHex(hashPassword(password, claimed.passwordSalt), claimed.passwordHash);
    return {
      valid: userMatch && passMatch,
      source: 'claimed',
      displayUsername: claimed.usernameDisplay,
    };
  }

  return { valid: false, source: 'unconfigured', displayUsername: '' };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.use('/api/admin', (_req: Request, res: Response, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envCreds = getEnvCredentials();
    const claimed = envCreds ? null : readClaimedCredentials();
    const source: 'env' | 'claimed' | 'unconfigured' = envCreds
      ? 'env'
      : claimed
        ? 'claimed'
        : 'unconfigured';

    const active = getActiveSession(req);
    res.json({
      configured: source !== 'unconfigured',
      source,
      authenticated: Boolean(active),
      username: active ? active.session.username : null,
    });
  });

  // One-time first-run setup when ADMIN_USERNAME / ADMIN_PASSWORD env secrets are unset.
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (getEnvCredentials() || readClaimedCredentials()) {
      res.status(409).json({
        error: 'Admin username and password are already configured. Please sign in instead.',
      });
      return;
    }

    const username = validateUsername(req.body?.username);
    const password = validatePassword(req.body?.password);

    if (!username) {
      res.status(400).json({
        error: 'Username must be 4–40 characters using letters, numbers, dots, underscores, or hyphens.',
      });
      return;
    }
    if (!password) {
      res.status(400).json({
        error: 'Password must be between 6 and 128 characters.',
      });
      return;
    }

    const saved = writeClaimedCredentials(username, password);
    const { token, expiresAt } = createSession(saved.usernameDisplay);
    res.status(201).json({
      token,
      expiresAt,
      username: saved.usernameDisplay,
      source: 'claimed',
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    if (isRateLimited(clientKey)) {
      res.status(429).json({
        error: 'Too many failed sign-in attempts. Please wait 15 minutes and try again.',
      });
      return;
    }

    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Please enter both username and password.' });
      return;
    }

    const check = verifyCredentials(username, password);
    if (check.source === 'unconfigured') {
      res.status(409).json({
        error: 'Admin credentials have not been set up yet. Complete first-time setup first.',
      });
      return;
    }

    if (!check.valid) {
      recordFailedLogin(clientKey);
      res.status(401).json({ error: 'Incorrect username or password.' });
      return;
    }

    loginFailures.delete(clientKey);
    const { token, expiresAt } = createSession(check.displayUsername);
    res.json({
      token,
      expiresAt,
      username: check.displayUsername,
      source: check.source,
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      sessions.delete(token);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/credentials', (req: Request, res: Response) => {
    const active = getActiveSession(req);
    if (!active) {
      res.status(401).json({ error: 'Admin session required. Please sign in again.' });
      return;
    }

    if (getEnvCredentials()) {
      res.status(403).json({
        error: 'Credentials are currently managed via server Secrets (ADMIN_USERNAME / ADMIN_PASSWORD). Update them in Settings → Secrets.',
      });
      return;
    }

    const claimed = readClaimedCredentials();
    if (!claimed) {
      res.status(409).json({ error: 'No stored admin credentials found to update.' });
      return;
    }

    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newUsername = validateUsername(req.body?.newUsername);
    const newPassword = validatePassword(req.body?.newPassword);

    if (!safeEqualHex(hashPassword(currentPassword, claimed.passwordSalt), claimed.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (!newUsername) {
      res.status(400).json({
        error: 'New username must be 4–40 characters using letters, numbers, dots, underscores, or hyphens.',
      });
      return;
    }
    if (!newPassword) {
      res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
      return;
    }

    const saved = writeClaimedCredentials(newUsername, newPassword);
    sessions.clear();
    const { token, expiresAt } = createSession(saved.usernameDisplay);
    res.json({
      token,
      expiresAt,
      username: saved.usernameDisplay,
      source: 'claimed',
    });
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Car Capital server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Car Capital server:', error);
  process.exit(1);
});
