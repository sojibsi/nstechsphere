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
    await db.sync(['reviews']);
    const { id } = await params;
    const body = await request.json();
    const updated = db.updateReview(id, body);
    if (!updated) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    await db.persist(['reviews']);
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update review' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await db.sync(['reviews']);
    const { id } = await params;
    const body = await request.json();
    const updated = db.updateReview(id, body);
    if (!updated) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    await db.persist(['reviews']);
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update review' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await db.sync(['reviews']);
    const { id } = await params;
    const deleted = db.deleteReview(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    await db.persist(['reviews']);
    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete review' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
