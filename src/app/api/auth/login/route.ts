import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import {
  getSessionCookieOptions,
  signCustomerSession,
  toPublicCustomer,
  verifyPassword,
} from '@/lib/auth/customer-auth';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`cust-login:${ip}`, 12, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait a few minutes and try again.' },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const identifier = String(body.identifier ?? body.email ?? body.phone ?? '').trim();
    const password = String(body.password ?? '');

    if (!identifier || !password) {
      return NextResponse.json(
        { error: 'Please enter your email or phone number and password' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const outcome = await db.atomicMutate('customers', [], [], () => {
      const customer = db.findCustomerByIdentifier(identifier);
      if (!customer) {
        return { error: 'Invalid email/phone or password', status: 401 as const };
      }
      if (customer.status === 'suspended') {
        return {
          error: 'Your account has been suspended. Please contact support.',
          status: 403 as const,
        };
      }
      const valid = verifyPassword(password, customer.password_hash);
      if (!valid) {
        return { error: 'Invalid email/phone or password', status: 401 as const };
      }

      const now = new Date().toISOString();
      db.updateCustomer(customer.id, {
        last_login_at: now,
        last_active_at: now,
        is_logged_in: true,
        last_page: '/account',
      });
      db.recordCustomerActivity(customer.id, 'LOGIN', 'Signed in to account', '/account');

      const refreshed = db.getCustomerById(customer.id)!;
      return { customer: refreshed, status: 200 as const };
    });

    if ('error' in outcome && outcome.error) {
      return NextResponse.json(
        { error: outcome.error },
        { status: outcome.status, headers: NO_STORE_HEADERS }
      );
    }

    const customer = outcome.customer!;
    const token = signCustomerSession(customer.id);
    const res = NextResponse.json(
      { customer: toPublicCustomer(customer) },
      { status: 200, headers: NO_STORE_HEADERS }
    );
    res.cookies.set({ ...getSessionCookieOptions(), value: token });
    return res;
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Login failed. Please try again.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
