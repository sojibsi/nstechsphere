import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { db } from '@/lib/store/local-db';
import { getSessionCustomerId, toPublicCustomer } from '@/lib/auth/customer-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

const BUCKET_NAME = 'product-media';
const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function POST(request: Request) {
  try {
    const customerId = await getSessionCustomerId();
    if (!customerId) {
      return NextResponse.json(
        { error: 'Please sign in to update your profile picture' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const contentTypeHeader = request.headers.get('content-type') || '';

    // Handle avatar removal via JSON
    if (contentTypeHeader.includes('application/json')) {
      const body = await request.json().catch(() => ({}));
      if (body.action === 'remove') {
        const updated = await db.atomicMutate('customers', [], [], () => {
          const c = db.updateCustomer(customerId, { avatar_url: '' });
          if (c) {
            db.recordCustomerActivity(customerId, 'PROFILE_UPDATE', 'Removed profile picture', '/account');
          }
          return c;
        });

        if (!updated) {
          return NextResponse.json(
            { error: 'Account not found' },
            { status: 404, headers: NO_STORE_HEADERS }
          );
        }

        return NextResponse.json(
          { customer: toPublicCustomer(updated), avatar_url: '' },
          { headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        { error: 'Invalid request' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Handle file upload via multipart/form-data
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please choose an image file to upload' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const mimeType = (file.type || 'image/jpeg').toLowerCase();
    if (!ALLOWED_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: 'Unsupported format. Please upload JPG, PNG, WebP, or GIF.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (file.size > MAX_AVATAR_BYTES) {
      return NextResponse.json(
        { error: 'Image size must be under 5 MB' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let publicUrl = '';
    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const sbServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (sbUrl && sbServiceKey && !sbUrl.includes('mock-') && !sbServiceKey.includes('mock-')) {
      try {
        const sb = createClient(sbUrl, sbServiceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const ext =
          mimeType.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
        const safeId = customerId.replace(/[^a-zA-Z0-9-_]/g, '');
        const filePath = `avatars/${safeId}-${Date.now()}.${ext}`;

        const { error: uploadError } = await sb.storage
          .from(BUCKET_NAME)
          .upload(filePath, buffer, {
            contentType: mimeType,
            upsert: true,
          });

        if (!uploadError) {
          const { data: urlData } = sb.storage.from(BUCKET_NAME).getPublicUrl(filePath);
          if (urlData?.publicUrl) {
            publicUrl = urlData.publicUrl;
          }
        } else {
          console.warn('[Avatar Upload] Supabase Storage fallback:', uploadError.message);
        }
      } catch (err: any) {
        console.warn('[Avatar Upload] Storage error:', err?.message || err);
      }
    }

    // Fallback to compact data URL if storage upload wasn't available and image is small (< 200KB)
    if (!publicUrl) {
      if (buffer.length > 220 * 1024) {
        return NextResponse.json(
          { error: 'Could not upload avatar to cloud storage. Please try a smaller image.' },
          { status: 500, headers: NO_STORE_HEADERS }
        );
      }
      publicUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;
    }

    const updated = await db.atomicMutate('customers', [], [], () => {
      const c = db.updateCustomer(customerId, { avatar_url: publicUrl });
      if (c) {
        db.recordCustomerActivity(customerId, 'PROFILE_UPDATE', 'Updated profile picture', '/account');
      }
      return c;
    });

    if (!updated) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { customer: toPublicCustomer(updated), avatar_url: publicUrl },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to upload profile picture' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
