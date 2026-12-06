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

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['landing_pages', 'products'], { force: true });
    const pages = db.getLandingPages();
    const productsById = new Map(db.getAllProductsAdmin().map((p) => [p.id, p]));

    const enriched = pages.map((lp) => {
      const prod = productsById.get(lp.product_id);
      return {
        ...lp,
        product: prod
          ? {
              id: prod.id,
              name: prod.name,
              name_bn: prod.name_bn,
              slug: prod.slug,
              sku: prod.sku,
              regular_price: prod.regular_price,
              sale_price: prod.sale_price,
              stock_quantity: prod.stock_quantity,
              image_url: prod.images?.[0]?.image_url || '/placeholder.png',
              free_delivery: prod.free_delivery,
            }
          : null,
      };
    });

    return NextResponse.json(enriched, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch landing pages' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json().catch(() => ({}));
    const productId = String(body.productId || body.product_id || '').trim();

    if (!productId) {
      return NextResponse.json(
        { error: 'Please select a product to create a landing page' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const created = await db.atomicMutate(
      'landing_pages',
      ['products', 'logs'],
      ['logs'],
      () =>
        db.createLandingPageForProduct(productId, {
          slug: body.slug,
          headline: body.headline,
          subheadline: body.subheadline,
          offer_badge: body.offer_badge,
          offer_price: body.offer_price !== undefined && body.offer_price !== '' ? Number(body.offer_price) : undefined,
          regular_price_override:
            body.regular_price_override !== undefined && body.regular_price_override !== ''
              ? Number(body.regular_price_override)
              : undefined,
          free_delivery: body.free_delivery !== undefined ? Boolean(body.free_delivery) : undefined,
          delivery_banner_text: body.delivery_banner_text,
          cta_text: body.cta_text,
          highlights: Array.isArray(body.highlights) ? body.highlights : undefined,
          countdown_minutes:
            body.countdown_minutes !== undefined ? Number(body.countdown_minutes) : undefined,
          is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
        })
    );

    return NextResponse.json(created, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to create landing page' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
