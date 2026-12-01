import { db } from '@/lib/store/local-db';
import { OrdersClient } from './OrdersClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function CustomerOrdersPage() {
  await db.sync(['orders']);
  const orders = db.getOrders();

  return <OrdersClient orders={orders} />;
}
