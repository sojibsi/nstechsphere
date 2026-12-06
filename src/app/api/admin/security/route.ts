import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import {
  getAdminCookieOptions,
  hashAdminPassword,
  requireAdmin,
  signAdminSession,
  verifyAdminPassword,
} from '@/lib/auth/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  await db.sync(['settings'], { force: true });
  const settings = db.getSettings();
  return NextResponse.json(
    {
      admin_email: settings.security?.admin_email || 'admin@nstechsphere.store',
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['settings', 'logs'], { force: true });
    const { email, currentPassword, newPassword } = await req.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Admin email is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    let nextPasswordToStore: string | undefined = undefined;
    if (newPassword) {
      if (String(newPassword).length < 6) {
        return NextResponse.json(
          { success: false, message: 'New password must be at least 6 characters' },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const currentStored = db.getSettings().security?.admin_password || 'admin';
      if (!verifyAdminPassword(String(currentPassword || ''), currentStored)) {
        return NextResponse.json(
          { success: false, message: 'Current password is incorrect' },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }
      // Store securely with salted scrypt hash
      nextPasswordToStore = hashAdminPassword(String(newPassword));
    }

    const cleanEmail = String(email).trim().toLowerCase();
    db.updateAdminSecurity(cleanEmail, nextPasswordToStore);
    await db.persist(['settings', 'logs']);

    const res = NextResponse.json(
      {
        success: true,
        message: 'Admin security credentials updated successfully',
        admin_email: cleanEmail,
      },
      { headers: NO_STORE_HEADERS }
    );
    // Refresh signed admin cookie with updated email
    res.cookies.set({ ...getAdminCookieOptions(), value: signAdminSession(cleanEmail) });
    return res;
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to update admin credentials' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
