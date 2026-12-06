import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';

export const ADMIN_SESSION_COOKIE = 'ns_admin_session';
const ADMIN_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getAdminSecret(): string {
  return (
    process.env.ADMIN_AUTH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'ns-techsphere-admin-auth-secret-v2'
  );
}

export function hashAdminPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyAdminPassword(inputPassword: string, storedPassword: string): boolean {
  if (!inputPassword || !storedPassword) return false;

  if (storedPassword.startsWith('scrypt:')) {
    const parts = storedPassword.split(':');
    if (parts.length !== 3) return false;
    const [, salt, keyHex] = parts;
    try {
      const keyBuf = Buffer.from(keyHex, 'hex');
      const derivedBuf = crypto.scryptSync(inputPassword, salt, 64);
      if (keyBuf.length !== derivedBuf.length) return false;
      return crypto.timingSafeEqual(keyBuf, derivedBuf);
    } catch {
      return false;
    }
  }

  // Safe constant-time comparison for legacy plaintext passwords before first password update
  const a = Buffer.from(inputPassword, 'utf8');
  const b = Buffer.from(storedPassword, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function signAdminSession(email: string): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({
      role: 'super_admin',
      email: email.trim().toLowerCase(),
      iat: now,
      exp: now + ADMIN_SESSION_TTL_MS,
    }),
    'utf8'
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getAdminSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): string | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getAdminSecret())
      .update(payload)
      .digest('base64url');

    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (decoded?.role !== 'super_admin' || typeof decoded?.email !== 'string') return null;
    if (typeof decoded?.exp !== 'number' || decoded.exp < Date.now()) return null;

    return decoded.email.trim().toLowerCase();
  } catch {
    return null;
  }
}

export function getAdminCookieOptions(maxAgeSeconds: number = 60 * 60 * 24 * 7) {
  return {
    name: ADMIN_SESSION_COOKIE,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export async function getAuthenticatedAdminEmail(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const sessionEmail = verifyAdminSessionToken(token);
    if (!sessionEmail) return null;

    await db.sync(['settings']);
    const expectedEmail = (
      db.getSettings().security?.admin_email || 'admin@nstechsphere.store'
    )
      .trim()
      .toLowerCase();

    if (sessionEmail !== expectedEmail) return null;
    return sessionEmail;
  } catch {
    return null;
  }
}

/**
 * Drop-in server-side guard for all Admin & write API routes.
 * Returns `null` when authorized, or a `401 Unauthorized` NextResponse when blocked.
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  const email = await getAuthenticatedAdminEmail();
  if (!email) {
    return NextResponse.json(
      { error: 'Unauthorized: Admin authentication required' },
      {
        status: 401,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    );
  }
  return null;
}
