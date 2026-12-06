import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { requireAdmin } from '@/lib/auth/admin-auth';
import {
  isCustomerOnline,
  normalizeEmail,
  normalizePhone,
  toPublicCustomer,
} from '@/lib/auth/customer-auth';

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
    await db.sync(['customers', 'orders', 'reviews', 'products'], { force: true });

    const customer = db.getCustomerById(id);
    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const normPhone = normalizePhone(customer.phone);
    const normEmail = normalizeEmail(customer.email);
    const normName = customer.full_name.trim().toLowerCase();

    const orders = db
      .getOrders()
      .filter((o) => {
        if (o.user_id && o.user_id === customer.id) return true;
        if (normPhone && normalizePhone(o.customer_phone) === normPhone) return true;
        if (o.customer_email && normalizeEmail(o.customer_email) === normEmail) return true;
        return false;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    const productsById = new Map(db.getProducts().map((p) => [p.id, p]));
    const reviews = db
      .getAllReviewsAdmin()
      .filter((r) => {
        if (r.user_id && r.user_id === customer.id) return true;
        if (normName && r.customer_name.trim().toLowerCase() === normName) return true;
        return false;
      })
      .map((r) => {
        const prod = productsById.get(r.product_id);
        return {
          ...r,
          product_name: prod?.name || 'Product',
          product_slug: prod?.slug || '',
        };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    const totalSpent = orders
      .filter((o) => o.order_status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.grand_total || 0), 0);

    return NextResponse.json(
      {
        customer: {
          ...toPublicCustomer(customer),
          is_online: isCustomerOnline(customer),
          order_count: orders.length,
          total_spent: totalSpent,
          review_count: reviews.length,
        },
        orders,
        reviews,
        activity_history: customer.activity_history || [],
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to load customer details' },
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

    const outcome = await db.atomicMutate('customers', [], [], () => {
      const existing = db.getCustomerById(id);
      if (!existing) return { error: 'Customer not found', status: 404 as const };

      const updates: Record<string, any> = {};
      if (body.status === 'active' || body.status === 'suspended') {
        updates.status = body.status;
        if (body.status === 'suspended') {
          updates.is_logged_in = false;
        }
      }
      if (body.first_name !== undefined) updates.first_name = String(body.first_name);
      if (body.last_name !== undefined) updates.last_name = String(body.last_name);
      if (body.address !== undefined) updates.address = String(body.address);
      if (body.city !== undefined) updates.city = String(body.city);

      const updated = db.updateCustomer(id, updates);
      if (!updated) return { error: 'Failed to update customer', status: 500 as const };
      return { customer: updated, status: 200 as const };
    });

    if ('error' in outcome && outcome.error) {
      return NextResponse.json(
        { error: outcome.error },
        { status: outcome.status, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { customer: toPublicCustomer(outcome.customer!) },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update customer' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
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
    const deleted = await db.atomicMutate('customers', ['logs'], ['logs'], () =>
      db.deleteCustomer(id)
    );

    if (!deleted) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to delete customer' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
