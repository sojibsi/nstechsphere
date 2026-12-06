import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import {
  getSessionCookieOptions,
  hashPassword,
  normalizeEmail,
  normalizePhone,
  signCustomerSession,
  toPublicCustomer,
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
    const rl = checkRateLimit(`cust-register:${ip}`, 8, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.' },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const firstName = String(body.firstName ?? body.first_name ?? '').trim();
    const lastName = String(body.lastName ?? body.last_name ?? '').trim();
    const email = normalizeEmail(String(body.email ?? ''));
    const phone = normalizePhone(String(body.phone ?? ''));
    const password = String(body.password ?? '');

    if (!firstName || firstName.length < 2) {
      return NextResponse.json(
        { error: 'First name must be at least 2 characters' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!lastName || lastName.length < 1) {
      return NextResponse.json(
        { error: 'Last name is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!phone || phone.length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid phone number (e.g. 01XXXXXXXXX)' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const passwordHash = hashPassword(password);

    const outcome = await db.atomicMutate('customers', ['logs'], ['logs'], () => {
      if (db.findCustomerByEmail(email)) {
        return { error: 'An account with this email already exists', status: 409 as const };
      }
      if (db.findCustomerByPhone(phone)) {
        return { error: 'An account with this phone number already exists', status: 409 as const };
      }
      const created = db.createCustomer({
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        password_hash: passwordHash,
      });
      return { customer: created, status: 201 as const };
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
      { status: 201, headers: NO_STORE_HEADERS }
    );
    res.cookies.set({ ...getSessionCookieOptions(), value: token });
    return res;
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Registration failed. Please try again.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
