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

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    await db.sync(['landing_pages', 'products'], { force: true });
    const lp = db.getLandingPageById(id) || db.getLandingPageBySlug(id);
    if (!lp) {
      return NextResponse.json(
        { error: 'Landing page not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    const product = db.getProductById(lp.product_id) || null;
    return NextResponse.json({ ...lp, product }, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch landing page' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));

    const updated = await db.atomicMutate('landing_pages', [], [], () =>
      db.updateLandingPage(id, {
        ...(body.slug !== undefined ? { slug: String(body.slug) } : {}),
        ...(body.headline !== undefined ? { headline: String(body.headline) } : {}),
        ...(body.subheadline !== undefined ? { subheadline: String(body.subheadline) } : {}),
        ...(body.offer_badge !== undefined ? { offer_badge: String(body.offer_badge) } : {}),
        ...(body.offer_price !== undefined
          ? {
              offer_price:
                body.offer_price === '' || body.offer_price === null
                  ? null
                  : Number(body.offer_price),
            }
          : {}),
        ...(body.regular_price_override !== undefined
          ? {
              regular_price_override:
                body.regular_price_override === '' || body.regular_price_override === null
                  ? null
                  : Number(body.regular_price_override),
            }
          : {}),
        ...(body.free_delivery !== undefined
          ? { free_delivery: Boolean(body.free_delivery) }
          : {}),
        ...(body.delivery_banner_text !== undefined
          ? { delivery_banner_text: String(body.delivery_banner_text) }
          : {}),
        ...(body.cta_text !== undefined ? { cta_text: String(body.cta_text) } : {}),
        ...(Array.isArray(body.highlights)
          ? { highlights: body.highlights.map((h: any) => String(h).trim()).filter(Boolean) }
          : {}),
        ...(body.countdown_minutes !== undefined
          ? { countdown_minutes: Number(body.countdown_minutes) || 0 }
          : {}),
        ...(body.is_active !== undefined ? { is_active: Boolean(body.is_active) } : {}),
      })
    );

    if (!updated) {
      return NextResponse.json(
        { error: 'Landing page not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update landing page' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    if (body.action === 'view') {
      await db.atomicMutate('landing_pages', [], [], () => {
        db.incrementLandingPageViews(id);
      });
      return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
    }
    return NextResponse.json({ ok: false }, { status: 400, headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200, headers: NO_STORE_HEADERS });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const deleted = await db.atomicMutate('landing_pages', [], [], () =>
      db.deleteLandingPage(id)
    );
    if (!deleted) {
      return NextResponse.json(
        { error: 'Landing page not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to delete landing page' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
