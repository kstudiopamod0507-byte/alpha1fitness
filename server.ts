import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CREDENTIALS_FILE = path.resolve(__dirname, '.admin-credentials.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

interface StoredCredentials {
  username: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

interface TokenPayload {
  username: string;
  exp: number;
}

// In-memory rate limiter for auth endpoints
const attempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 15) {
    return false;
  }
  entry.count += 1;
  return true;
}

function isEnvConfigured(): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  return Boolean(envPass && envPass.length > 0);
}

function getEnvCredentials(): { username: string; passcode: string } | null {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (!envPass) return null;
  const envUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  return { username: envUser, passcode: envPass };
}

function readStoredCredentials(): StoredCredentials | null {
  try {
    if (!fs.existsSync(CREDENTIALS_FILE)) return null;
    const raw = fs.readFileSync(CREDENTIALS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredCredentials;
    if (
      typeof parsed?.username === 'string' &&
      typeof parsed?.salt === 'string' &&
      typeof parsed?.passwordHash === 'string'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredCredentials(creds: StoredCredentials): void {
  const tmpFile = `${CREDENTIALS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(creds, null, 2), { mode: 0o600 });
  fs.renameSync(tmpFile, CREDENTIALS_FILE);
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(username: string): string {
  const payload: TokenPayload = { username, exp: Date.now() + TOKEN_TTL_MS };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!safeCompareStrings(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload?.username || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  (req as Request & { adminUser?: string }).adminUser = payload.username;
  next();
}

function verifyCurrentPassword(username: string, password: string): boolean {
  const envCreds = getEnvCredentials();
  if (envCreds) {
    return (
      safeCompareStrings(username.toLowerCase(), envCreds.username.toLowerCase()) &&
      safeCompareStrings(password, envCreds.passcode)
    );
  }
  const stored = readStoredCredentials();
  if (!stored) return false;
  if (!safeCompareStrings(username.toLowerCase(), stored.username.toLowerCase())) {
    return false;
  }
  const { hash } = hashPassword(password, stored.salt);
  return safeCompareStrings(hash, stored.passwordHash);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envLocked = isEnvConfigured();
    const stored = readStoredCredentials();
    res.json({
      configured: envLocked || stored !== null,
      envLocked,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a minute.' });
      return;
    }
    if (isEnvConfigured() || readStoredCredentials() !== null) {
      res.status(409).json({ error: 'Admin account is already configured.' });
      return;
    }

    const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (rawUsername.length < 3 || rawUsername.length > 50) {
      res.status(400).json({ error: 'Username must be 3–50 characters.' });
      return;
    }
    if (rawPassword.length < 6 || rawPassword.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const { salt, hash } = hashPassword(rawPassword);
    writeStoredCredentials({
      username: rawUsername,
      salt,
      passwordHash: hash,
      updatedAt: new Date().toISOString(),
    });

    const token = signToken(rawUsername);
    res.status(201).json({ token, username: rawUsername });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
      return;
    }

    const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawUsername || !rawPassword) {
      res.status(400).json({ error: 'Enter both username and password.' });
      return;
    }

    if (!isEnvConfigured() && readStoredCredentials() === null) {
      res.status(400).json({ error: 'Admin account not set up yet.' });
      return;
    }

    if (!verifyCurrentPassword(rawUsername, rawPassword)) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const canonicalUsername = getEnvCredentials()?.username || readStoredCredentials()?.username || rawUsername;
    const token = signToken(canonicalUsername);
    res.json({ token, username: canonicalUsername });
  });

  app.get('/api/admin/me', requireAdminAuth, (req: Request, res: Response) => {
    const username = (req as Request & { adminUser?: string }).adminUser;
    res.json({ authenticated: true, username });
  });

  app.post('/api/admin/credentials', requireAdminAuth, (req: Request, res: Response) => {
    if (isEnvConfigured()) {
      res.status(400).json({
        error: 'Credentials are managed via ADMIN_USERNAME / ADMIN_PASSCODE environment secrets.',
      });
      return;
    }

    const currentUsername = (req as Request & { adminUser?: string }).adminUser || '';
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newUsername = typeof req.body?.newUsername === 'string' ? req.body.newUsername.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!verifyCurrentPassword(currentUsername, currentPassword)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const stored = readStoredCredentials();
    if (!stored) {
      res.status(400).json({ error: 'Admin credentials not initialized.' });
      return;
    }

    const nextUsername = newUsername || stored.username;
    if (nextUsername.length < 3 || nextUsername.length > 50) {
      res.status(400).json({ error: 'New username must be 3–50 characters.' });
      return;
    }

    let nextSalt = stored.salt;
    let nextHash = stored.passwordHash;
    if (newPassword) {
      if (newPassword.length < 6 || newPassword.length > 128) {
        res.status(400).json({ error: 'New password must be at least 6 characters.' });
        return;
      }
      const hashed = hashPassword(newPassword);
      nextSalt = hashed.salt;
      nextHash = hashed.hash;
    }

    writeStoredCredentials({
      username: nextUsername,
      salt: nextSalt,
      passwordHash: nextHash,
      updatedAt: new Date().toISOString(),
    });

    const token = signToken(nextUsername);
    res.json({ token, username: nextUsername });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
