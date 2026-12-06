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
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await db.sync(['products']);
    const { slug } = await params;
    const product = db.getProductBySlug(slug) || db.getProductById(slug);
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(product, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { slug } = await params;
    const body = await request.json();

    const updated = await db.atomicMutate('products', ['brands', 'logs'], ['logs'], () => {
      const product = db.getProductBySlug(slug) || db.getProductById(slug);
      if (!product) return null;
      return db.updateProduct(product.id, body);
    });

    if (!updated) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update product' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { slug } = await params;

    const result = await db.atomicMutate('products', ['logs'], ['logs'], () => {
      const product = db.getProductBySlug(slug) || db.getProductById(slug);
      const deleted = product ? db.deleteProduct(product.id) : false;
      return { deleted, products: db.getAllProductsAdmin() };
    });

    return NextResponse.json(
      { success: true, deleted: result.deleted, products: result.products },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to delete product' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
