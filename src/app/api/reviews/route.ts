import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET(request: Request) {
  try {
    await db.sync(['reviews']);
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const all = searchParams.get('all') === 'true';

    if (all) {
      return NextResponse.json(db.getAllReviewsAdmin(), { headers: NO_STORE_HEADERS });
    }

    if (productId) {
      return NextResponse.json(db.getReviewsByProduct(productId), { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json(db.getAllReviewsAdmin(), { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  try {
    await db.sync(['reviews']);
    const { productId, customerName, rating, comment } = await request.json();
    if (!productId || !customerName || !rating || !comment) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const review = db.addReview(productId, customerName, Number(rating), comment);
    await db.persist(['reviews']);
    return NextResponse.json(review, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to submit review' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await db.sync(['reviews']);
    const body = await request.json();
    const { action, ids, updates } = body || {};

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'Review IDs array is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    let affected = 0;
    if (action === 'delete') {
      affected = db.bulkDeleteReviews(ids);
    } else if (action === 'update' && updates && typeof updates === 'object') {
      affected = db.bulkUpdateReviews(ids, updates);
    } else {
      return NextResponse.json(
        { error: 'Invalid bulk action' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await db.persist(['reviews']);
    return NextResponse.json({ success: true, affected }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to process bulk review action' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
