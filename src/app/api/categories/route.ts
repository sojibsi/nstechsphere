import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET(request: Request) {
  try {
    await db.sync(['categories']);
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';
    const categories = all ? db.getAllCategoriesAdmin() : db.getCategories();
    return NextResponse.json(categories, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  try {
    await db.sync(['categories', 'logs']);
    const body = await request.json();
    if (!body.name) {
      return NextResponse.json(
        { error: 'Category name is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const created = db.createCategory(body);
    await db.persist(['categories', 'logs']);
    return NextResponse.json(created, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await db.sync(['categories']);
    const body = await request.json();
    const { action, ids, updates } = body || {};

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'Category IDs array is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    let affected = 0;
    if (action === 'delete') {
      affected = db.bulkDeleteCategories(ids);
    } else if (action === 'update' && updates && typeof updates === 'object') {
      affected = db.bulkUpdateCategories(ids, updates);
    } else {
      return NextResponse.json(
        { error: 'Invalid bulk action' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await db.persist(['categories']);
    return NextResponse.json({ success: true, affected }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to process bulk category action' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
