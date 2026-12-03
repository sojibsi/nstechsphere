import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import {
  getSessionCookieOptions,
  getSessionCustomerId,
} from '@/lib/auth/customer-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function POST() {
  try {
    const customerId = await getSessionCustomerId();
    if (customerId) {
      await db.atomicMutate('customers', [], [], () => {
        db.markCustomerOffline(customerId);
      });
    }

    const res = NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
    res.cookies.set({ ...getSessionCookieOptions(0), value: '' });
    return res;
  } catch {
    const res = NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
    res.cookies.set({ ...getSessionCookieOptions(0), value: '' });
    return res;
  }
}
