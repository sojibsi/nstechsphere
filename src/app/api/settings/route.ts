import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { requireAdmin } from '@/lib/auth/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET() {
  try {
    await db.sync(['settings']);
    // Strictly stripped of admin credentials (security.admin_password / admin_email)
    const publicSettings = db.getPublicSettings();
    return NextResponse.json(publicSettings, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json(
      { error: 'Failed to load settings' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await db.sync(['settings', 'logs'], { force: true });
    const body = await request.json();
    // Prevent accidental credential overwrite through general settings endpoint
    if (body && typeof body === 'object' && 'security' in body) {
      delete body.security;
    }
    db.updateSettings(body);
    await db.persist(['settings', 'logs']);
    return NextResponse.json(db.getPublicSettings(), { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
