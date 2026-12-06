import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';
import { ReviewReactionType } from '@/types';
import { getAuthenticatedAdminEmail, requireAdmin } from '@/lib/auth/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

const VALID_REACTIONS: ReviewReactionType[] = ['like', 'love', 'helpful'];

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const action = body?.action;
    const isVerifiedAdmin = Boolean(await getAuthenticatedAdminEmail());

    if (action === 'react') {
      const reactionType = body?.type as ReviewReactionType;
      if (!VALID_REACTIONS.includes(reactionType)) {
        return NextResponse.json(
          { error: 'Invalid reaction type' },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const asAdmin = Boolean(body?.asAdmin) && isVerifiedAdmin;
      const delta: 1 | -1 = body?.delta === -1 ? -1 : 1;

      const updated = await db.atomicMutate('reviews', [], [], () =>
        db.toggleReviewReaction(id, reactionType, delta, asAdmin)
      );
      if (!updated) {
        return NextResponse.json(
          { error: 'Review not found' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
    }

    if (action === 'reply') {
      const comment = typeof body?.comment === 'string' ? body.comment.trim() : '';
      const rawAuthor = typeof body?.authorName === 'string' ? body.authorName.trim() : '';
      const asAdmin = Boolean(body?.asAdmin) && isVerifiedAdmin;

      if (!comment) {
        return NextResponse.json(
          { error: 'Reply comment is required' },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      if (!asAdmin && !rawAuthor) {
        return NextResponse.json(
          { error: 'Your name is required to reply' },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      // Prevent non-admin users from impersonating the official store name
      const normalizedBrand = (db.getSettings().general?.brand_name || 'NS TechSphere')
        .toLowerCase()
        .replace(/\s+/g, '');
      if (!asAdmin && rawAuthor.toLowerCase().replace(/\s+/g, '') === normalizedBrand) {
        return NextResponse.json(
          { error: 'Official store name is reserved for NS TechSphere staff' },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }

      const updated = await db.atomicMutate('reviews', [], ['settings'], () =>
        db.addReviewReply(id, rawAuthor, comment, asAdmin)
      );
      if (!updated) {
        return NextResponse.json(
          { error: 'Review not found' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(updated, { status: 201, headers: NO_STORE_HEADERS });
    }

    if (action === 'delete_reply') {
      if (!isVerifiedAdmin) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401, headers: NO_STORE_HEADERS }
        );
      }
      const replyId = typeof body?.replyId === 'string' ? body.replyId : '';
      if (!replyId) {
        return NextResponse.json(
          { error: 'replyId is required' },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const updated = await db.atomicMutate('reviews', [], [], () =>
        db.deleteReviewReply(id, replyId)
      );
      if (!updated) {
        return NextResponse.json(
          { error: 'Review not found' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json(
      { error: 'Unsupported action' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to process review interaction' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await db.atomicMutate('reviews', [], [], () =>
      db.updateReview(id, body)
    );
    if (!updated) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update review' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await db.atomicMutate('reviews', [], [], () =>
      db.updateReview(id, body)
    );
    if (!updated) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update review' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const result = await db.atomicMutate('reviews', [], [], () => {
      const deleted = db.deleteReview(id);
      return { deleted, reviews: db.getAllReviewsAdmin() };
    });
    return NextResponse.json(
      { success: true, deleted: result.deleted, reviews: result.reviews },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to delete review' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
