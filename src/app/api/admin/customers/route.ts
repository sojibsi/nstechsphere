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

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    await db.sync(['customers', 'orders', 'reviews'], { force: true });

    const customers = db.getCustomers();
    const orders = db.getOrders();
    const reviews = db.getAllReviewsAdmin();

    const enriched = customers.map((c) => {
      const normPhone = normalizePhone(c.phone);
      const normEmail = normalizeEmail(c.email);
      const normName = c.full_name.trim().toLowerCase();

      const customerOrders = orders.filter((o) => {
        if (o.user_id && o.user_id === c.id) return true;
        if (normPhone && normalizePhone(o.customer_phone) === normPhone) return true;
        if (o.customer_email && normalizeEmail(o.customer_email) === normEmail) return true;
        return false;
      });

      const totalSpent = customerOrders
        .filter((o) => o.order_status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.grand_total || 0), 0);

      const customerReviews = reviews.filter((r) => {
        if (r.user_id && r.user_id === c.id) return true;
        if (normName && r.customer_name.trim().toLowerCase() === normName) return true;
        return false;
      });

      const pub = toPublicCustomer(c);
      return {
        ...pub,
        is_online: isCustomerOnline(c),
        order_count: customerOrders.length,
        total_spent: totalSpent,
        review_count: customerReviews.length,
        activity_count: Array.isArray(c.activity_history) ? c.activity_history.length : 0,
      };
    });

    // Sort: Online users first, then by most recent activity / join date
    enriched.sort((a, b) => {
      if (a.is_online !== b.is_online) return a.is_online ? -1 : 1;
      const timeA = new Date(a.last_active_at || a.created_at).getTime();
      const timeB = new Date(b.last_active_at || b.created_at).getTime();
      return timeB - timeA;
    });

    const activeNowCount = enriched.filter((c) => c.is_online).length;

    return NextResponse.json(
      {
        customers: enriched,
        totalCount: enriched.length,
        activeNowCount,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch customers' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
