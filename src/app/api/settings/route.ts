import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

export async function GET() {
  try {
    await db.sync(['settings']);
    const settings = db.getSettings();
    return NextResponse.json(settings, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to load settings' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  try {
    await db.sync(['settings', 'logs']);
    const body = await request.json();
    const updated = db.updateSettings(body);
    await db.persist(['settings', 'logs']);
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
