import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { getSessionCustomerId } from '@/lib/auth/customer-auth';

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
    const customerId = await getSessionCustomerId();
    if (!customerId) {
      return NextResponse.json({ ok: false }, { status: 200, headers: NO_STORE_HEADERS });
    }

    const body = await request.json().catch(() => ({}));
    const page = typeof body.page === 'string' ? body.page.slice(0, 120) : undefined;

    await db.atomicMutate('customers', [], [], () => {
      db.touchCustomerPresence(customerId, page);
    });

    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200, headers: NO_STORE_HEADERS });
  }
}
