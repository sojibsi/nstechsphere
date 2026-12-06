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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';
    await db.sync(['products', 'categories', 'brands'], { force: all });

    const q = searchParams.get('q');
    const categorySlug = searchParams.get('category');
    const brandSlug = searchParams.get('brand');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sort = searchParams.get('sort');
    const featured = searchParams.get('featured');

    let products = all ? db.getAllProductsAdmin() : db.getProducts();

    if (q) {
      products = db.searchProducts(q);
      if (!all) products = products.filter((p) => p.status === 'published');
    }

    if (categorySlug) {
      const matchingSlugs = db.getCategorySlugsIncludingChildren(categorySlug);
      products = products.filter((p) =>
        p.categories?.some((c) => matchingSlugs.has(c.slug))
      );
    }

    if (brandSlug) {
      products = products.filter((p) => p.brand?.slug === brandSlug);
    }

    if (minPrice) {
      products = products.filter(
        (p) => (p.sale_price ?? p.regular_price) >= Number(minPrice)
      );
    }

    if (maxPrice) {
      products = products.filter(
        (p) => (p.sale_price ?? p.regular_price) <= Number(maxPrice)
      );
    }

    if (featured === 'true') {
      products = products.filter((p) => p.is_featured);
    }

    if (sort === 'price-asc') {
      products = [...products].sort(
        (a, b) => (a.sale_price ?? a.regular_price) - (b.sale_price ?? b.regular_price)
      );
    } else if (sort === 'price-desc') {
      products = [...products].sort(
        (a, b) => (b.sale_price ?? b.regular_price) - (a.sale_price ?? a.regular_price)
      );
    } else if (sort === 'best-selling') {
      products = [...products].sort((a, b) => (b.review_count || 0) - (a.review_count || 0));
    }

    return NextResponse.json(products, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to retrieve products' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    if (!body.name || body.regular_price === undefined || body.regular_price === '') {
      return NextResponse.json(
        { error: 'Product name and regular price are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const created = await db.atomicMutate('products', ['brands', 'logs'], ['logs'], () =>
      db.createProduct(body)
    );
    return NextResponse.json(created, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to create product' },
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
        { error: 'Product IDs array is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (action !== 'delete' && !(action === 'update' && updates && typeof updates === 'object')) {
      return NextResponse.json(
        { error: 'Invalid bulk action' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await db.atomicMutate('products', ['logs'], ['logs'], () => {
      const affected =
        action === 'delete'
          ? db.bulkDeleteProducts(ids)
          : db.bulkUpdateProducts(ids, updates);
      return { affected, products: db.getAllProductsAdmin() };
    });

    return NextResponse.json(
      { success: true, affected: result.affected, products: result.products },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to process bulk product action' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
