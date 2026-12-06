import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import {
  getAdminCookieOptions,
  getAuthenticatedAdminEmail,
  signAdminSession,
  verifyAdminPassword,
} from '@/lib/auth/admin-auth';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET() {
  const adminEmail = await getAuthenticatedAdminEmail();
  if (!adminEmail) {
    return NextResponse.json(
      { authenticated: false },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }
  return NextResponse.json(
    { authenticated: true, adminEmail },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many login attempts. Please try again in ${Math.ceil(rl.retryAfterSeconds / 60)} minute(s).`,
        },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    await db.sync(['settings'], { force: true });
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const security = db.getSettings().security;
    const expectedEmail = (security?.admin_email || 'admin@nstechsphere.store').trim().toLowerCase();
    const storedPass = security?.admin_password || 'admin';
    const isValid =
      String(email).trim().toLowerCase() === expectedEmail &&
      verifyAdminPassword(String(password), storedPass);

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Invalid Admin Email or Password' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const signedToken = signAdminSession(expectedEmail);
    const res = NextResponse.json(
      {
        success: true,
        message: 'Authentication successful',
        adminEmail: expectedEmail,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
    res.cookies.set({ ...getAdminCookieOptions(), value: signedToken });
    return res;
  } catch {
    return NextResponse.json(
      { success: false, message: 'Internal server authentication error' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  res.cookies.set({ ...getAdminCookieOptions(0), value: '' });
  return res;
}
