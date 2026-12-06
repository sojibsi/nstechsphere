import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin-auth';

export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json(
    { error: 'Initial setup is disabled after deployment.' },
    { status: 403 }
  );
}
