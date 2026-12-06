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
    const updated = await db.atomicMutate('categories', [], [], () =>
      db.updateCategory(id, body)
    );
    if (!updated) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update category' },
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
    const result = await db.atomicMutate('categories', [], [], () => {
      const deleted = db.deleteCategory(id);
      return { deleted, categories: db.getAllCategoriesAdmin() };
    });
    return NextResponse.json(
      { success: true, deleted: result.deleted, categories: result.categories },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to delete category' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
