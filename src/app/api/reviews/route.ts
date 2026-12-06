import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { getSessionCustomerId } from '@/lib/auth/customer-auth';
import { requireAdmin } from '@/lib/auth/admin-auth';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const all = searchParams.get('all') === 'true';
    await db.sync(['reviews'], { force: all });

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
    const ip = getClientIp(request);
    const rl = checkRateLimit(`review-post:${ip}`, 6, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many reviews submitted. Please wait a few minutes.' },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const { productId, customerName, rating, comment } = await request.json();
    const customerId = await getSessionCustomerId();

    if (!productId || !rating || !comment) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const review = await db.atomicMutate(
      'reviews',
      customerId ? ['customers', 'products'] : [],
      customerId ? ['customers'] : [],
      () => {
        const loggedCustomer = customerId ? db.getCustomerById(customerId) : undefined;
        const resolvedName = loggedCustomer?.full_name || String(customerName || '').trim();
        if (!resolvedName) {
          throw new Error('Customer name is required');
        }
        const created = db.addReview(
          productId,
          resolvedName,
          Number(rating),
          comment,
          loggedCustomer?.id,
          loggedCustomer?.avatar_url
        );
        if (loggedCustomer) {
          const prod = db.getProductById(productId);
          db.recordCustomerActivity(
            loggedCustomer.id,
            'REVIEW',
            `Reviewed ${prod?.name || 'a product'} (${Number(rating)}★)`,
            prod?.slug ? `/products/${prod.slug}` : undefined
          );
        }
        return created;
      }
    );
    return NextResponse.json(review, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to submit review' },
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
        { error: 'Review IDs array is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (action !== 'delete' && !(action === 'update' && updates && typeof updates === 'object')) {
      return NextResponse.json(
        { error: 'Invalid bulk action' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await db.atomicMutate('reviews', [], [], () => {
      const affected =
        action === 'delete'
          ? db.bulkDeleteReviews(ids)
          : db.bulkUpdateReviews(ids, updates);
      return { affected, reviews: db.getAllReviewsAdmin() };
    });

    return NextResponse.json(
      { success: true, affected: result.affected, reviews: result.reviews },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to process bulk review action' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
