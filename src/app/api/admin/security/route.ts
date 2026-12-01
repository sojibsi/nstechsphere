import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET() {
  await db.sync(['settings']);
  const settings = db.getSettings();
  return NextResponse.json(
    {
      admin_email: settings.security?.admin_email || 'admin@nstechsphere.store',
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function PUT(req: Request) {
  try {
    await db.sync(['settings', 'logs']);
    const { email, currentPassword, newPassword } = await req.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Admin email is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (newPassword) {
      const currentStored = db.getSettings().security?.admin_password || 'admin';
      if (currentPassword !== currentStored) {
        return NextResponse.json(
          { success: false, message: 'Current password is incorrect' },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }
    }

    db.updateAdminSecurity(email, newPassword);
    await db.persist(['settings', 'logs']);

    return NextResponse.json(
      {
        success: true,
        message: 'Admin security credentials updated successfully',
        admin_email: email,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to update admin credentials' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
