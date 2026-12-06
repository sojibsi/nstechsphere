import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { requireAdmin } from '@/lib/auth/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';
    await db.sync(['brands'], { force: all });
    const brands = all ? db.getAllBrandsAdmin() : db.getBrands();
    return NextResponse.json(brands, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch brands' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    if (!body.name) {
      return NextResponse.json(
        { error: 'Brand name is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const created = await db.atomicMutate('brands', [], [], () =>
      db.createBrand(body)
    );
    return NextResponse.json(created, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to create brand' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const { action, ids, updates } = body || {};

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'Brand IDs array is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (action !== 'delete' && !(action === 'update' && updates && typeof updates === 'object')) {
      return NextResponse.json(
        { error: 'Invalid bulk action' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await db.atomicMutate('brands', [], [], () => {
      const affected =
        action === 'delete'
          ? db.bulkDeleteBrands(ids)
          : db.bulkUpdateBrands(ids, updates);
      return { affected, brands: db.getAllBrandsAdmin() };
    });

    return NextResponse.json(
      { success: true, affected: result.affected, brands: result.brands },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to process bulk brand action' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
