import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { requireAdmin } from '@/lib/auth/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['coupons']);
    const coupons = db.getCoupons();
    return NextResponse.json(coupons, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch coupons' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['coupons']);
    const body = await request.json();
    if (!body.code || !body.discount_value) {
      return NextResponse.json(
        { error: 'Code and discount value are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const created = db.createCoupon(body);
    await db.persist(['coupons']);
    return NextResponse.json(created, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create coupon' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['coupons']);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const success = db.deleteCoupon(id);
    await db.persist(['coupons']);
    return NextResponse.json({ success }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete coupon' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
