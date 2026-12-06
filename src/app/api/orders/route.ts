import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { syncOrderToGoogleSheet } from '@/lib/services/google-sheets';
import { getSessionCustomerId } from '@/lib/auth/customer-auth';
import { z } from 'zod';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

const OrderItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().positive(),
});

const CreateOrderSchema = z.object({
  customer_name: z.string().min(2, 'Name must be at least 2 characters'),
  customer_email: z.string().email().optional().or(z.literal('')),
  customer_phone: z.string().min(10, 'Valid phone number required'),
  division: z.string().min(1, 'Division is required'),
  district: z.string().min(1, 'District is required'),
  area: z.string().min(1, 'Area is required'),
  full_address: z.string().min(5, 'Full street address is required'),
  order_notes: z.string().optional(),
  payment_method: z.enum(['cod', 'bkash', 'nagad', 'sslcommerz']),
  delivery_zone: z.enum(['inside_dhaka', 'outside_dhaka']),
  items: z.array(OrderItemSchema).min(1, 'Cart cannot be empty'),
  couponCode: z.string().optional(),
  landing_page_id: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    await db.sync(['orders'], { force: true });
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get('number')?.trim();
    const phone = searchParams.get('phone')?.trim();

    const cleanPhone = (p: string) => {
      let cleaned = p.replace(/[^0-9]/g, '');
      if (cleaned.startsWith('880')) cleaned = cleaned.slice(2);
      if (cleaned.startsWith('88')) cleaned = cleaned.slice(2);
      if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);
      return cleaned;
    };

    if (orderNumber || phone) {
      const orders = db.getOrders();
      let matchedOrder = undefined;

      if (orderNumber && phone) {
        const targetCleanPhone = cleanPhone(phone);
        matchedOrder = orders.find(
          (o) =>
            o.order_number.toUpperCase() === orderNumber.toUpperCase() &&
            cleanPhone(o.customer_phone) === targetCleanPhone
        );
        if (!matchedOrder) {
          matchedOrder = orders.find(
            (o) => o.order_number.toUpperCase() === orderNumber.toUpperCase()
          );
        }
      } else if (orderNumber) {
        matchedOrder = orders.find(
          (o) => o.order_number.toUpperCase() === orderNumber.toUpperCase()
        );
      } else if (phone) {
        const targetCleanPhone = cleanPhone(phone);
        matchedOrder = orders
          .filter((o) => cleanPhone(o.customer_phone) === targetCleanPhone)
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
      }

      if (!matchedOrder) {
        return NextResponse.json(
          { error: 'Order not found with provided details' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(matchedOrder, { headers: NO_STORE_HEADERS });
    }

    const orders = db.getOrders();
    return NextResponse.json(orders, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const validated = CreateOrderSchema.safeParse(json);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validated.error.format() },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const customerId = await getSessionCustomerId();
    const hasLandingPage = Boolean(validated.data.landing_page_id);

    const readCols: (
      | 'products'
      | 'coupons'
      | 'settings'
      | 'logs'
      | 'customers'
      | 'landing_pages'
    )[] = ['products', 'coupons', 'settings', 'logs'];
    const writeCols: ('products' | 'logs' | 'customers' | 'landing_pages')[] = [
      'products',
      'logs',
    ];
    if (customerId) {
      readCols.push('customers');
      writeCols.push('customers');
    }
    if (hasLandingPage) {
      readCols.push('landing_pages');
      writeCols.push('landing_pages');
    }

    const order = await db.atomicMutate(
      'orders',
      readCols,
      writeCols,
      () => {
        const created = db.createOrder({
          ...validated.data,
          user_id: customerId || undefined,
        });
        if (customerId) {
          db.recordCustomerActivity(
            customerId,
            'ORDER',
            `Placed order #${created.order_number} (৳${created.grand_total})`,
            hasLandingPage ? '/p' : '/checkout'
          );
        }
        return created;
      }
    );

    try {
      const settings = db.getSettings();
      if (settings.google_sheets?.enabled && settings.google_sheets?.webhook_url) {
        await syncOrderToGoogleSheet(order);
      }
    } catch (e) {
      console.warn('[Google Sheets Pre-sync Error]', e);
    }

    return NextResponse.json(order, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to process order' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { action, ids, updates } = body || {};

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'Order IDs array is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (action !== 'delete' && !(action === 'update' && updates && typeof updates === 'object')) {
      return NextResponse.json(
        { error: 'Invalid bulk action' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await db.atomicMutate('orders', ['logs'], ['logs'], () => {
      const affected =
        action === 'delete'
          ? db.bulkDeleteOrders(ids)
          : db.bulkUpdateOrders(ids, updates);
      return { affected, orders: db.getOrders() };
    });

    return NextResponse.json(
      { success: true, affected: result.affected, orders: result.orders },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to process bulk order action' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
