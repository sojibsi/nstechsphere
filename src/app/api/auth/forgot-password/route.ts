import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import {
  hashPassword,
  normalizeEmail,
  normalizePhone,
} from '@/lib/auth/customer-auth';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`cust-forgot:${ip}`, 8, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many reset attempts. Please try again after 15 minutes.' },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const action = String(body.action ?? 'request');
    const email = normalizeEmail(String(body.email ?? ''));
    const phone = normalizePhone(String(body.phone ?? ''));

    if (!email || !phone) {
      return NextResponse.json(
        { error: 'Please provide both your registered email and phone number' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (action === 'request') {
      const outcome = await db.atomicMutate('customers', [], [], () => {
        const customer = db.findCustomerByEmail(email);
        if (!customer || normalizePhone(customer.phone) !== phone) {
          return {
            error: 'No account found matching this email and phone number combination',
            status: 404 as const,
          };
        }

        const code = String(Math.floor(100000 + Math.random() * 900000));
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

        db.updateCustomer(customer.id, {
          reset_code: code,
          reset_code_expires_at: expiresAt,
        });

        const maskedPhone =
          customer.phone.length >= 6
            ? `${customer.phone.slice(0, 3)}****${customer.phone.slice(-3)}`
            : customer.phone;

        return {
          status: 200 as const,
          verificationCode: code,
          maskedPhone,
          expiresInMinutes: 15,
        };
      });

      if ('error' in outcome && outcome.error) {
        return NextResponse.json(
          { error: outcome.error },
          { status: outcome.status, headers: NO_STORE_HEADERS }
        );
      }

      return NextResponse.json(
        {
          success: true,
          verificationCode: outcome.verificationCode,
          maskedPhone: outcome.maskedPhone,
          expiresInMinutes: outcome.expiresInMinutes,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (action === 'reset') {
      const code = String(body.code ?? '').trim();
      const newPassword = String(body.newPassword ?? '');

      if (!code || code.length !== 6) {
        return NextResponse.json(
          { error: 'Please enter the 6-digit verification code' },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      if (!newPassword || newPassword.length < 6) {
        return NextResponse.json(
          { error: 'New password must be at least 6 characters' },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      const newHash = hashPassword(newPassword);

      const outcome = await db.atomicMutate('customers', [], [], () => {
        const customer = db.findCustomerByEmail(email);
        if (!customer || normalizePhone(customer.phone) !== phone) {
          return { error: 'Account verification failed', status: 404 as const };
        }
        if (!customer.reset_code || customer.reset_code !== code) {
          return { error: 'Invalid verification code', status: 400 as const };
        }
        if (
          !customer.reset_code_expires_at ||
          new Date(customer.reset_code_expires_at).getTime() < Date.now()
        ) {
          return { error: 'Verification code has expired. Please request a new one.', status: 400 as const };
        }

        db.updateCustomer(customer.id, {
          password_hash: newHash,
          reset_code: undefined,
          reset_code_expires_at: undefined,
        });
        db.recordCustomerActivity(customer.id, 'PASSWORD_RESET', 'Password reset via forgot-password flow', '/account');

        return { status: 200 as const };
      });

      if ('error' in outcome && outcome.error) {
        return NextResponse.json(
          { error: outcome.error },
          { status: outcome.status, headers: NO_STORE_HEADERS }
        );
      }

      return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Password reset failed' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
