import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { requireAdmin } from '@/lib/auth/admin-auth';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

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
    await db.sync(['messages'], { force: true });
    return NextResponse.json(db.getMessages(), { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch support messages' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`support-msg:${ip}`, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many messages sent. Please wait a few minutes and try again.' },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json();
    const customerName = String(body?.customer_name || body?.name || '').trim();
    const customerPhone = String(body?.customer_phone || body?.phone || '').trim();
    const message = String(body?.message || '').trim();

    if (!customerName || !customerPhone || !message) {
      return NextResponse.json(
        { error: 'Name, phone number, and message are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const created = await db.atomicMutate('messages', ['logs'], ['logs'], () =>
      db.createMessage({
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: body?.customer_email || body?.email,
        subject: body?.subject || 'General Inquiry',
        order_number: body?.order_number || body?.orderNumber,
        message,
      })
    );

    return NextResponse.json(created, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to submit support message' },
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
        { error: 'Message IDs array is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (action !== 'delete' && !(action === 'update' && updates && typeof updates === 'object')) {
      return NextResponse.json(
        { error: 'Invalid bulk action' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await db.atomicMutate('messages', [], [], () => {
      const affected =
        action === 'delete'
          ? db.bulkDeleteMessages(ids)
          : db.bulkUpdateMessages(ids, updates);
      return { affected, messages: db.getMessages() };
    });

    return NextResponse.json(
      { success: true, affected: result.affected, messages: result.messages },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to process bulk message action' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
