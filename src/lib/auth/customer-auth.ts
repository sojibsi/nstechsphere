import crypto from 'crypto';
import { cookies } from 'next/headers';
import { CustomerAccount, PublicCustomer } from '@/types';

export const CUSTOMER_SESSION_COOKIE = 'ns_customer_session';
export const ONLINE_WINDOW_MS = 150_000; // 2.5 minutes live online threshold

function getAuthSecret(): string {
  return (
    process.env.CUSTOMER_AUTH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'ns-techsphere-customer-auth-secret-v1'
  );
}

export function normalizeEmail(email: string): string {
  return String(email || '').trim().toLowerCase();
}

export function normalizePhone(phone: string): string {
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  if (digits.startsWith('8801') && digits.length === 13) {
    return `0${digits.slice(3)}`;
  }
  if (digits.startsWith('1') && digits.length === 10) {
    return `0${digits}`;
  }
  return digits;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export function signCustomerSession(customerId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ cid: customerId, iat: Date.now() }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyCustomerSession(token: string | undefined | null): string | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  try {
    const expectedSig = crypto
      .createHmac('sha256', getAuthSecret())
      .update(payload)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof decoded?.cid === 'string' ? decoded.cid : null;
  } catch {
    return null;
  }
}

export async function getSessionCustomerId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value;
    return verifyCustomerSession(token);
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAgeSeconds: number = 60 * 60 * 24 * 30) {
  return {
    name: CUSTOMER_SESSION_COOKIE,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export function isCustomerOnline(c: CustomerAccount): boolean {
  if (!c.is_logged_in || !c.last_active_at || c.status === 'suspended') return false;
  const ts = new Date(c.last_active_at).getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts < ONLINE_WINDOW_MS;
}

export function toPublicCustomer(c: CustomerAccount): PublicCustomer {
  return {
    id: c.id,
    first_name: c.first_name,
    last_name: c.last_name,
    full_name: `${c.first_name} ${c.last_name}`.trim(),
    email: c.email,
    phone: c.phone,
    avatar_url: c.avatar_url || '',
    address: c.address || '',
    city: c.city || '',
    status: c.status || 'active',
    is_online: isCustomerOnline(c),
    last_login_at: c.last_login_at,
    last_active_at: c.last_active_at,
    last_page: c.last_page,
    created_at: c.created_at,
    updated_at: c.updated_at,
  };
}
