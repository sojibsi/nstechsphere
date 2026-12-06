import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { requireAdmin } from '@/lib/auth/admin-auth';
import { z } from 'zod';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

const EditableOrderItemSchema = z.object({
  id: z.string().max(120).optional(),
  product_id: z.string().max(120).optional(),
  variant_id: z.string().max(120).optional(),
  product_name: z.string().trim().min(1, 'Product name is required').max(200),
  variant_name: z.string().max(120).optional(),
  sku: z.string().max(80).optional(),
  unit_price: z.number().finite().min(0, 'Unit price cannot be negative').max(10000000),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(999),
  image_url: z.string().max(500).optional(),
});

const PatchOrderSchema = z.object({
  customer_name: z.string().trim().min(2, 'Customer name must be at least 2 characters').max(120).optional(),
  customer_email: z.string().trim().max(160).optional(),
  customer_phone: z.string().trim().min(6, 'Valid phone number is required').max(25).optional(),
  division: z.string().trim().min(1).max(80).optional(),
  district: z.string().trim().min(1).max(80).optional(),
  area: z.string().trim().min(1).max(120).optional(),
  full_address: z.string().trim().min(3, 'Full address is required').max(400).optional(),
  order_notes: z.string().max(500).optional(),
  internal_notes: z.string().max(1000).optional(),
  payment_method: z.enum(['cod', 'bkash', 'nagad', 'sslcommerz']).optional(),
  payment_status: z.enum(['unpaid', 'pending', 'paid', 'failed', 'refunded']).optional(),
  order_status: z
    .enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'])
    .optional(),
  tracking_number: z.string().max(120).optional(),
  shipping_charge: z.number().finite().min(0, 'Delivery charge cannot be negative').max(100000).optional(),
  discount: z.number().finite().min(0, 'Discount cannot be negative').max(10000000).optional(),
  items: z.array(EditableOrderItemSchema).min(1, 'Order must contain at least 1 item').max(50).optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await db.sync(['orders']);
    const { id } = await params;
    const order = db.getOrderByNumber(id) || db.getOrders().find((o) => o.id === id);

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(order, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const rawBody = await request.json();
    const parsed = PatchOrderSchema.safeParse(rawBody);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Invalid order update data';
      return NextResponse.json(
        { error: firstIssue, details: parsed.error.format() },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const body = parsed.data;
    const isFullDetailsEdit =
      body.customer_name !== undefined ||
      body.customer_phone !== undefined ||
      body.customer_email !== undefined ||
      body.division !== undefined ||
      body.district !== undefined ||
      body.area !== undefined ||
      body.full_address !== undefined ||
      body.order_notes !== undefined ||
      body.internal_notes !== undefined ||
      body.payment_method !== undefined ||
      body.shipping_charge !== undefined ||
      body.discount !== undefined ||
      body.items !== undefined;

    const updated = await db.atomicMutate('orders', ['logs'], ['logs'], () => {
      const order = db.getOrderByNumber(id) || db.getOrders().find((o) => o.id === id);
      if (!order) return null;

      if (isFullDetailsEdit) {
        return db.updateOrderDetails(order.id, body);
      }

      if (body.order_status) db.updateOrderStatus(order.id, body.order_status);
      if (body.payment_status) db.updateOrderPaymentStatus(order.id, body.payment_status);
      if (body.tracking_number !== undefined) db.updateOrderTracking(order.id, body.tracking_number);
      return order;
    });

    if (!updated) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update order' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const result = await db.atomicMutate('orders', ['logs'], ['logs'], () => {
      const deleted = db.deleteOrder(id);
      return { deleted, orders: db.getOrders() };
    });
    return NextResponse.json(
      { success: true, deleted: result.deleted, orders: result.orders },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to delete order' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
