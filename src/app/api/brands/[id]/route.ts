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

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await db.atomicMutate('brands', [], [], () =>
      db.updateBrand(id, body)
    );
    if (!updated) {
      return NextResponse.json(
        { error: 'Brand not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update brand' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const result = await db.atomicMutate('brands', [], [], () => {
      const deleted = db.deleteBrand(id);
      return { deleted, brands: db.getAllBrandsAdmin() };
    });
    return NextResponse.json(
      { success: true, deleted: result.deleted, brands: result.brands },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to delete brand' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
