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
    const body = await request.json();

    const updated = await db.atomicMutate('orders', ['logs'], ['logs'], () => {
      const order = db.getOrderByNumber(id) || db.getOrders().find((o) => o.id === id);
      if (!order) return null;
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
