import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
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
  try {
    await db.sync(['products', 'brands', 'logs']);
    const { slug } = await params;
    const body = await request.json();
    const product = db.getProductBySlug(slug) || db.getProductById(slug);
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    const updated = db.updateProduct(product.id, body);
    await db.persist(['products', 'logs']);
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await db.sync(['products', 'logs']);
    const { slug } = await params;
    const product = db.getProductBySlug(slug) || db.getProductById(slug);
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    const deleted = db.deleteProduct(product.id);
    await db.persist(['products', 'logs']);
    return NextResponse.json({ success: deleted }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
