import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { requireAdmin } from '@/lib/auth/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET() {
  try {
    await db.sync(['menus']);
    const menus = db.getMenuItems();
    return NextResponse.json(menus, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch menus' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['menus']);
    const body = await request.json();
    if (!body.title || !body.url) {
      return NextResponse.json(
        { error: 'Title and URL are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const created = db.createMenuItem(body);
    await db.persist(['menus']);
    return NextResponse.json(created, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create menu item' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['menus']);
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const updated = db.updateMenuItem(body.id, body);
    await db.persist(['menus']);
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update menu item' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['menus']);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const deleted = db.deleteMenuItem(id);
    await db.persist(['menus']);
    return NextResponse.json({ success: deleted }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete menu item' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
