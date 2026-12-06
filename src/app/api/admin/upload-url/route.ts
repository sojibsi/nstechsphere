import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { requireAdmin } from '@/lib/auth/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

const BUCKET_NAME = 'product-media';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
]);

const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey || url.includes('mock-') || serviceKey.includes('mock-')) {
      return NextResponse.json(
        { error: 'Cloud storage is not configured. Please check Supabase credentials.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const fileName = String(body?.fileName || 'file').trim();
    const contentType = String(body?.contentType || '').toLowerCase().trim();
    const fileSize = Number(body?.fileSize || 0);
    const mediaType = body?.mediaType === 'video' ? 'video' : 'image';
    const customFolder = body?.folder === 'brands' ? 'brands' : '';

    if (mediaType === 'image') {
      if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
        return NextResponse.json(
          { error: 'Unsupported image format. Allowed: PNG, JPG, WebP, SVG, AVIF, GIF.' },
          { status: 400 }
        );
      }
      if (fileSize > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          { error: 'Image size exceeds 10 MB limit.' },
          { status: 400 }
        );
      }
    } else {
      if (!ALLOWED_VIDEO_TYPES.has(contentType)) {
        return NextResponse.json(
          { error: 'Unsupported video format. Allowed: MP4, WebM, MOV.' },
          { status: 400 }
        );
      }
      if (fileSize > MAX_VIDEO_SIZE) {
        return NextResponse.json(
          { error: 'Video size exceeds 50 MB limit.' },
          { status: 400 }
        );
      }
    }

    const sb = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Ensure bucket exists (idempotent check)
    const { data: buckets } = await sb.storage.listBuckets();
    const existingBucket = buckets?.find((b) => b.name === BUCKET_NAME);
    if (!existingBucket) {
      await sb.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: MAX_VIDEO_SIZE,
        allowedMimeTypes: [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES],
      });
    } else if (
      contentType === 'image/svg+xml' &&
      Array.isArray(existingBucket.allowed_mime_types) &&
      !existingBucket.allowed_mime_types.includes('image/svg+xml')
    ) {
      await sb.storage.updateBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: MAX_VIDEO_SIZE,
        allowedMimeTypes: [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES],
      });
    }

    // Build safe unique storage path
    const extFromName = fileName.includes('.')
      ? fileName.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '')
      : '';
    const fallbackExt =
      contentType
        .split('/')[1]
        ?.replace('jpeg', 'jpg')
        .replace('quicktime', 'mov')
        .replace('svg+xml', 'svg') || (mediaType === 'video' ? 'mp4' : 'png');
    const safeExt = extFromName || fallbackExt;
    const baseName = fileName
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40) || mediaType;

    const folder = customFolder || (mediaType === 'video' ? 'videos' : 'images');
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${baseName}.${safeExt}`;

    const { data: signed, error: signErr } = await sb.storage
      .from(BUCKET_NAME)
      .createSignedUploadUrl(filePath);

    if (signErr || !signed?.signedUrl) {
      return NextResponse.json(
        { error: signErr?.message || 'Failed to generate upload URL' },
        { status: 500 }
      );
    }

    const { data: publicData } = sb.storage.from(BUCKET_NAME).getPublicUrl(filePath);

    return NextResponse.json({
      signedUrl: signed.signedUrl,
      token: signed.token,
      path: signed.path,
      publicUrl: publicData.publicUrl,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Upload preparation failed' },
      { status: 500 }
    );
  }
}
