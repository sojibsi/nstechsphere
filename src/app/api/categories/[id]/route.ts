import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await db.sync(['categories']);
    const { id } = await params;
    const body = await request.json();
    const updated = db.updateCategory(id, body);
    if (!updated) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    await db.persist(['categories']);
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await db.sync(['categories']);
    const { id } = await params;
    const deleted = db.deleteCategory(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    await db.persist(['categories']);
    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
