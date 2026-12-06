import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { isCustomerOnline, toPublicCustomer } from '@/lib/auth/customer-auth';
import { requireAdmin } from '@/lib/auth/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    await db.sync(['orders', 'products', 'categories', 'coupons', 'customers'], { force: true });
    const orders = db.getOrders();
    const products = db.getAllProductsAdmin();
    const categories = db.getAllCategoriesAdmin();
    const coupons = db.getCoupons();
    const customers = db.getCustomers();

    const totalSales = orders.reduce((sum, o) => sum + (o.grand_total || 0), 0);
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.order_status === 'pending').length;
    const completedOrders = orders.filter((o) => o.order_status === 'delivered').length;
    const lowStockProducts = products.filter((p) => p.stock_quantity < 10);

    const activeCustomers = customers
      .filter((c) => isCustomerOnline(c))
      .map((c) => toPublicCustomer(c));

    return NextResponse.json(
      {
        totalSales,
        totalOrders,
        pendingOrders,
        completedOrders,
        totalProducts: products.length,
        totalCategories: categories.length,
        totalCoupons: coupons.length,
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
        recentOrders: orders.slice(0, 5),
        totalCustomers: customers.length,
        activeCustomersCount: activeCustomers.length,
        activeCustomers,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to compute admin statistics' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
