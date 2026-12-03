import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import {
  getSessionCookieOptions,
  getSessionCustomerId,
  hashPassword,
  normalizeEmail,
  normalizePhone,
  toPublicCustomer,
  verifyPassword,
} from '@/lib/auth/customer-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function GET(request: Request) {
  try {
    const customerId = await getSessionCustomerId();
    if (!customerId) {
      return NextResponse.json({ customer: null }, { headers: NO_STORE_HEADERS });
    }

    const { searchParams } = new URL(request.url);
    const includeHistory = searchParams.get('history') === 'true';

    if (includeHistory) {
      await db.sync(['customers', 'orders', 'reviews', 'products'], { force: true });
    } else {
      await db.sync(['customers'], { force: true });
    }

    const customer = db.getCustomerById(customerId);
    if (!customer || customer.status === 'suspended') {
      const res = NextResponse.json({ customer: null }, { headers: NO_STORE_HEADERS });
      res.cookies.set({ ...getSessionCookieOptions(0), value: '' });
      return res;
    }

    const publicCustomer = toPublicCustomer(customer);

    if (!includeHistory) {
      return NextResponse.json({ customer: publicCustomer }, { headers: NO_STORE_HEADERS });
    }

    const normPhone = normalizePhone(customer.phone);
    const normEmail = normalizeEmail(customer.email);
    const normFullName = customer.full_name.trim().toLowerCase();

    const orders = db
      .getOrders()
      .filter((o) => {
        if (o.user_id && o.user_id === customer.id) return true;
        if (normPhone && normalizePhone(o.customer_phone) === normPhone) return true;
        if (o.customer_email && normalizeEmail(o.customer_email) === normEmail) return true;
        return false;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    const productsById = new Map(db.getProducts().map((p) => [p.id, p]));
    const reviews = db
      .getAllReviewsAdmin()
      .filter((r) => {
        if (r.user_id && r.user_id === customer.id) return true;
        if (normFullName && r.customer_name.trim().toLowerCase() === normFullName) return true;
        return false;
      })
      .map((r) => {
        const prod = productsById.get(r.product_id);
        return {
          ...r,
          product_name: prod?.name || 'Product',
          product_slug: prod?.slug || '',
          product_image: prod?.images?.[0]?.image_url || '',
        };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json(
      {
        customer: publicCustomer,
        orders,
        reviews,
        activityHistory: customer.activity_history || [],
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to load profile' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const customerId = await getSessionCustomerId();
    if (!customerId) {
      return NextResponse.json(
        { error: 'Please sign in to update your profile' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const firstName =
      body.firstName !== undefined
        ? String(body.firstName).trim()
        : body.first_name !== undefined
        ? String(body.first_name).trim()
        : undefined;
    const lastName =
      body.lastName !== undefined
        ? String(body.lastName).trim()
        : body.last_name !== undefined
        ? String(body.last_name).trim()
        : undefined;
    const email = body.email !== undefined ? normalizeEmail(String(body.email)) : undefined;
    const phone = body.phone !== undefined ? normalizePhone(String(body.phone)) : undefined;
    const address = body.address !== undefined ? String(body.address).trim() : undefined;
    const city = body.city !== undefined ? String(body.city).trim() : undefined;
    const avatarUrl =
      body.avatar_url !== undefined ? String(body.avatar_url).trim() : undefined;
    const currentPassword = String(body.currentPassword ?? '');
    const newPassword = String(body.newPassword ?? '');

    if (firstName !== undefined && firstName.length < 2) {
      return NextResponse.json(
        { error: 'First name must be at least 2 characters' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (lastName !== undefined && lastName.length < 1) {
      return NextResponse.json(
        { error: 'Last name is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (phone !== undefined && phone.length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid phone number' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (newPassword && newPassword.length < 6) {
      return NextResponse.json(
        { error: 'New password must be at least 6 characters' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const outcome = await db.atomicMutate('customers', [], [], () => {
      const existing = db.getCustomerById(customerId);
      if (!existing) {
        return { error: 'Account not found', status: 404 as const };
      }

      if (email && email !== normalizeEmail(existing.email)) {
        const dupEmail = db.findCustomerByEmail(email);
        if (dupEmail && dupEmail.id !== existing.id) {
          return { error: 'This email address is already in use', status: 409 as const };
        }
      }

      if (phone && phone !== normalizePhone(existing.phone)) {
        const dupPhone = db.findCustomerByPhone(phone);
        if (dupPhone && dupPhone.id !== existing.id) {
          return { error: 'This phone number is already in use', status: 409 as const };
        }
      }

      const updates: Record<string, any> = {};
      if (firstName !== undefined) updates.first_name = firstName;
      if (lastName !== undefined) updates.last_name = lastName;
      if (email !== undefined) updates.email = email;
      if (phone !== undefined) updates.phone = phone;
      if (address !== undefined) updates.address = address;
      if (city !== undefined) updates.city = city;
      if (avatarUrl !== undefined) updates.avatar_url = avatarUrl;

      if (newPassword) {
        if (!currentPassword || !verifyPassword(currentPassword, existing.password_hash)) {
          return { error: 'Current password is incorrect', status: 400 as const };
        }
        updates.password_hash = hashPassword(newPassword);
      }

      const updated = db.updateCustomer(existing.id, updates);
      if (!updated) {
        return { error: 'Failed to update profile', status: 500 as const };
      }

      if (newPassword) {
        db.recordCustomerActivity(existing.id, 'PASSWORD_RESET', 'Password changed from profile', '/account');
      } else {
        db.recordCustomerActivity(existing.id, 'PROFILE_UPDATE', 'Updated profile details', '/account');
      }

      return { customer: db.getCustomerById(existing.id)!, status: 200 as const };
    });

    if ('error' in outcome && outcome.error) {
      return NextResponse.json(
        { error: outcome.error },
        { status: outcome.status, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { customer: toPublicCustomer(outcome.customer!) },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update profile' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
