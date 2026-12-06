import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { syncOrderToGoogleSheet } from '@/lib/services/google-sheets';
import { requireAdmin } from '@/lib/auth/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['orders', 'settings']);
    const json = await request.json();
    const { orderId, orderNumber } = json;

    const orders = db.getOrders();
    const order = orders.find(
      (o) => o.id === orderId || (orderNumber && o.order_number === orderNumber)
    );

    if (!order) {
      return NextResponse.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    const result = await syncOrderToGoogleSheet(order);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to sync order' },
      { status: 500 }
    );
  }
}
