import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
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
  try {
    await db.sync(['orders', 'logs']);
    const { id } = await params;
    const body = await request.json();
    const order = db.getOrderByNumber(id) || db.getOrders().find((o) => o.id === id);

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (body.order_status) {
      db.updateOrderStatus(order.id, body.order_status);
    }

    if (body.payment_status) {
      db.updateOrderPaymentStatus(order.id, body.payment_status);
    }

    if (body.tracking_number !== undefined) {
      db.updateOrderTracking(order.id, body.tracking_number);
    }

    await db.persist(['orders', 'logs']);
    return NextResponse.json(order, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await db.sync(['orders', 'logs']);
    const { id } = await params;
    const deleted = db.deleteOrder(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    await db.persist(['orders', 'logs']);
    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete order' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
