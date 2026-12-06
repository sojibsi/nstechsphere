import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { syncOrderToGoogleSheet } from '@/lib/services/google-sheets';
import { getSessionCustomerId } from '@/lib/auth/customer-auth';
import { requireAdmin } from '@/lib/auth/admin-auth';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { validateOrderAntiFraud } from '@/lib/security/anti-fraud';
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
  quantity: z.number().int().positive().max(25),
});

const CreateOrderSchema = z.object({
  customer_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  customer_email: z.string().email().optional().or(z.literal('')),
  customer_phone: z.string().min(10, 'Valid phone number required').max(20),
  division: z.string().min(1, 'Division is required').max(80),
  district: z.string().min(1, 'District is required').max(80),
  area: z.string().min(1, 'Area is required').max(100),
  full_address: z.string().min(5, 'Full street address is required').max(300),
  order_notes: z.string().max(400).optional(),
  payment_method: z.enum(['cod', 'bkash', 'nagad', 'sslcommerz']),
  delivery_zone: z.enum(['inside_dhaka', 'outside_dhaka']),
  items: z.array(OrderItemSchema).min(1, 'Cart cannot be empty').max(20),
  couponCode: z.string().max(40).optional(),
  landing_page_id: z.string().max(80).optional(),
  website_url: z.string().optional(), // Invisible honeypot trap
  form_loaded_at: z.number().optional(), // Human speed guard
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get('number')?.trim();
    const phone = searchParams.get('phone')?.trim();

    // Listing ALL orders requires verified Super Admin authentication!
    if (!orderNumber && !phone) {
      const denied = await requireAdmin();
      if (denied) return denied;
      await db.sync(['orders'], { force: true });
      return NextResponse.json(db.getOrders(), { headers: NO_STORE_HEADERS });
    }

    await db.sync(['orders'], { force: true });
    const cleanPhone = (p: string) => {
      let cleaned = p.replace(/[^0-9]/g, '');
      if (cleaned.startsWith('880')) cleaned = cleaned.slice(2);
      if (cleaned.startsWith('88')) cleaned = cleaned.slice(2);
      if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);
      return cleaned;
    };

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
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);

    // Layer 1: IP-based Rate Limiting (max 3 orders per 15 min per IP)
    const rl = checkRateLimit(`order-create:${clientIp}`, 3, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error:
            'এই ডিভাইস থেকে অল্প সময়ে অনেকগুলো অর্ডার চেষ্টা করা হয়েছে। অনুগ্রহ করে ১৫ মিনিট পর আবার চেষ্টা করুন অথবা আমাদের কল করুন।',
        },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const json = await request.json();
    const validated = CreateOrderSchema.safeParse(json);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে সকল তথ্য সঠিকভাবে পূরণ করুন।', details: validated.error.format() },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Sync orders & settings for real-time Anti-Fake-Order verification
    await db.sync(['orders', 'settings'], { force: true });
    const antiFraudCfg = db.getSettings().anti_fraud;
    const fraudResult = validateOrderAntiFraud({
      customer_name: validated.data.customer_name,
      customer_phone: validated.data.customer_phone,
      full_address: validated.data.full_address,
      honeypot: validated.data.website_url,
      form_loaded_at: validated.data.form_loaded_at,
      existingOrders: db.getOrders(),
      blockedPhones: antiFraudCfg?.blocked_phones || [],
      cooldownMinutes: antiFraudCfg?.cooldown_minutes ?? 30,
      maxPendingPerPhone: antiFraudCfg?.max_pending_per_phone ?? 2,
    });

    if (!fraudResult.allowed) {
      return NextResponse.json(
        { error: fraudResult.error || 'অর্ডার যাচাই ব্যর্থ হয়েছে।' },
        { status: fraudResult.statusCode || 400, headers: NO_STORE_HEADERS }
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

    const { website_url: _hp, form_loaded_at: _fla, ...cleanOrderInput } = validated.data;

    const order = await db.atomicMutate('orders', readCols, writeCols, () => {
      const created = db.createOrder({
        ...cleanOrderInput,
        customer_phone: fraudResult.normalizedPhone,
        client_ip: clientIp,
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
    });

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
  const denied = await requireAdmin();
  if (denied) return denied;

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
