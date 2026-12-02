'use client';

import React, { useState, useEffect } from 'react';
import { Review, ReviewReactionType } from '@/types';
import { useApp } from '@/lib/context/app-context';
import {
  Star,
  ThumbsUp,
  Heart,
  Flame,
  MessageSquare,
  Send,
  BadgeCheck,
} from 'lucide-react';

interface ProductReviewsSectionProps {
  productId: string;
  reviews: Review[];
  setReviews: React.Dispatch<React.SetStateAction<Review[]>>;
}

const REACTION_META: {
  type: ReviewReactionType;
  labelEn: string;
  labelBn: string;
  emoji: string;
  activeClass: string;
}[] = [
  {
    type: 'like',
    labelEn: 'Like',
    labelBn: 'লাইক',
    emoji: '👍',
    activeClass:
      'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  },
  {
    type: 'love',
    labelEn: 'Love',
    labelBn: 'লাভ',
    emoji: '❤️',
    activeClass:
      'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800',
  },
  {
    type: 'helpful',
    labelEn: 'Helpful',
    labelBn: 'উপকারী',
    emoji: '🔥',
    activeClass:
      'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  },
];

export function ProductReviewsSection({
  productId,
  reviews,
  setReviews,
}: ProductReviewsSectionProps) {
  const { language, t, showToast, settings } = useApp();
  const isBn = language === 'bn';

  // New Review Form State
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Visitor Reaction Tracking (localStorage persisted per review+type)
  const [userReactions, setUserReactions] = useState<Record<string, ReviewReactionType[]>>({});
  const [reactingKey, setReactingKey] = useState<string | null>(null);

  // Inline Reply Form State
  const [openReplyId, setOpenReplyId] = useState<string | null>(null);
  const [replyAuthorName, setReplyAuthorName] = useState('');
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  useEffect(() => {
    try {
      const savedReactions = localStorage.getItem('ns_review_reactions');
      if (savedReactions) {
        const parsed = JSON.parse(savedReactions);
        if (parsed && typeof parsed === 'object') setUserReactions(parsed);
      }
      const savedName = localStorage.getItem('ns_visitor_name');
      if (savedName) {
        setReplyAuthorName(savedName);
      }
    } catch {}
  }, []);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !comment.trim()) {
      showToast(
        isBn ? 'অনুগ্রহ করে আপনার নাম ও মতামত লিখুন' : 'Please provide your name and review comment',
        'error'
      );
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          customerName: reviewerName.trim(),
          rating,
          comment: comment.trim(),
        }),
      });

      if (res.ok) {
        const newReview = await res.json();
        setReviews((prev) => [newReview, ...prev]);
        try {
          localStorage.setItem('ns_visitor_name', reviewerName.trim());
          setReplyAuthorName(reviewerName.trim());
        } catch {}
        setReviewerName('');
        setComment('');
        showToast(
          isBn ? 'আপনার মতামত সফলভাবে জমা হয়েছে' : 'Review submitted successfully!',
          'success'
        );
      }
    } catch {
      showToast(isBn ? 'মতামত জমা দেওয়া যায়নি' : 'Failed to submit review', 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleToggleReaction = async (reviewId: string, type: ReviewReactionType) => {
    const key = `${reviewId}:${type}`;
    if (reactingKey === key) return;

    const existingForReview = userReactions[reviewId] || [];
    const alreadyActive = existingForReview.includes(type);
    const delta: 1 | -1 = alreadyActive ? -1 : 1;

    // Optimistic UI update
    const nextUserReactions: Record<string, ReviewReactionType[]> = {
      ...userReactions,
      [reviewId]: alreadyActive
        ? existingForReview.filter((r) => r !== type)
        : [...existingForReview, type],
    };
    setUserReactions(nextUserReactions);
    try {
      localStorage.setItem('ns_review_reactions', JSON.stringify(nextUserReactions));
    } catch {}

    setReviews((prev) =>
      prev.map((rev) => {
        if (rev.id !== reviewId) return rev;
        const curr = rev.reactions || { like: 0, love: 0, helpful: 0, admin_reactions: [] };
        return {
          ...rev,
          reactions: {
            ...curr,
            [type]: Math.max(0, (curr[type] || 0) + delta),
          },
        };
      })
    );

    setReactingKey(key);
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'react', type, delta }),
      });
      if (res.ok) {
        const updatedReview: Review = await res.json();
        setReviews((prev) => prev.map((rev) => (rev.id === reviewId ? updatedReview : rev)));
      }
    } catch {
      // keep optimistic state or ignore transient error
    } finally {
      setReactingKey(null);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!replyAuthorName.trim() || !replyText.trim()) {
      showToast(
        isBn ? 'অনুগ্রহ করে আপনার নাম ও উত্তর লিখুন' : 'Please enter your name and reply message',
        'error'
      );
      return;
    }

    setIsSubmittingReply(true);
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reply',
          authorName: replyAuthorName.trim(),
          comment: replyText.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setReviews((prev) => prev.map((rev) => (rev.id === reviewId ? data : rev)));
        try {
          localStorage.setItem('ns_visitor_name', replyAuthorName.trim());
        } catch {}
        setReplyText('');
        setOpenReplyId(null);
        showToast(
          isBn ? 'আপনার উত্তরটি সফলভাবে যুক্ত হয়েছে!' : 'Your reply has been posted!',
          'success'
        );
      } else {
        showToast(
          data?.error || (isBn ? 'উত্তর পাঠানো যায়নি' : 'Failed to post reply'),
          'error'
        );
      }
    } catch {
      showToast(isBn ? 'নেটওয়ার্ক সমস্যা হয়েছে' : 'Network error while posting reply', 'error');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const renderReactionIcon = (type: ReviewReactionType, isActive: boolean) => {
    if (type === 'like') {
      return <ThumbsUp className={`w-3.5 h-3.5 ${isActive ? 'fill-current' : ''}`} />;
    }
    if (type === 'love') {
      return <Heart className={`w-3.5 h-3.5 ${isActive ? 'fill-current' : ''}`} />;
    }
    return <Flame className={`w-3.5 h-3.5 ${isActive ? 'fill-current' : ''}`} />;
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const brandLogoUrl = settings?.general?.logo_url || '/images/ns-logo.jpg';
  const brandName = settings?.general?.brand_name || 'NS TechSphere';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">{t.reviews}</h2>
        <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-bold text-neutral-600 dark:text-neutral-300">
          {reviews.length}
        </span>
      </div>

      {/* Submit Review Box */}
      <form
        onSubmit={handleReviewSubmit}
        className="p-5 sm:p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 space-y-4 shadow-subtle"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider">
          {isBn ? 'মতামত লিখুন' : 'Leave a Review'}
        </h3>
        <div>
          <label className="text-[11px] font-semibold text-neutral-500 block mb-1">
            {isBn ? 'আপনার পূর্ণ নাম' : 'Your Full Name'}
          </label>
          <input
            type="text"
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            placeholder={isBn ? 'যেমন: তানভীর আহমেদ' : 'e.g. Tanvir Ahmed'}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
            required
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-neutral-500 block mb-1">
            {isBn ? 'রেটিং' : 'Rating'}
          </label>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
          >
            <option value="5">
              {isBn ? '★★★★★ (৫/৫ অসাধারণ)' : '★★★★★ (5/5 Exceptional)'}
            </option>
            <option value="4">
              {isBn ? '★★★★☆ (৪/৫ খুব ভালো)' : '★★★★☆ (4/5 Very Good)'}
            </option>
            <option value="3">
              {isBn ? '★★★☆☆ (৩/৫ মোটামুটি)' : '★★★☆☆ (3/5 Average)'}
            </option>
          </select>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-neutral-500 block mb-1">
            {isBn ? 'আপনার মতামত' : 'Review Comment'}
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder={
              isBn
                ? 'এই পণ্যটি ব্যবহারের অভিজ্ঞতা শেয়ার করুন...'
                : 'Share your experience with this gadget...'
            }
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none resize-none focus:border-black dark:focus:border-white transition-colors"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmittingReview}
          className="w-full py-2.5 px-4 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-smooth disabled:opacity-50"
        >
          {isSubmittingReview
            ? isBn
              ? 'জমা হচ্ছে...'
              : 'Submitting...'
            : t.submitReview}
        </button>
      </form>

      {/* Existing Reviews List with Reactions & Threaded Replies */}
      <div className="space-y-3.5">
        {reviews.length === 0 ? (
          <p className="text-xs text-neutral-400">
            {isBn ? 'এই পণ্যটিতে প্রথম রিভিউ দিন!' : 'Be the first to review this product!'}
          </p>
        ) : (
          reviews.map((r) => {
            const reactions = r.reactions || { like: 0, love: 0, helpful: 0, admin_reactions: [] };
            const adminReactions = reactions.admin_reactions || [];
            const myReactions = userReactions[r.id] || [];
            const replies = r.replies || [];
            const isReplying = openReplyId === r.id;

            return (
              <div
                key={r.id}
                className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 space-y-3 transition-all"
              >
                {/* Review Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-xs font-black text-foreground shrink-0 uppercase">
                      {r.customer_name?.trim().charAt(0) || 'C'}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-foreground truncate">
                        {r.customer_name}
                      </div>
                      {r.created_at && (
                        <div className="text-[10px] text-neutral-400">
                          {formatDate(r.created_at)}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 text-neutral-900 dark:text-neutral-100 shrink-0 pt-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < r.rating
                            ? 'fill-current text-foreground'
                            : 'text-neutral-300 dark:text-neutral-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Review Text */}
                <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-neutral-300 leading-relaxed font-bengali">
                  {r.comment}
                </p>

                {/* Official Store Reaction Badge (when NS TechSphere reacts from Admin Panel) */}
                {adminReactions.length > 0 && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-100/90 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-[10px] font-bold text-foreground">
                    <img
                      src={brandLogoUrl}
                      alt={brandName}
                      className="w-4 h-4 rounded-full object-cover ring-1 ring-neutral-300 dark:ring-neutral-700"
                    />
                    <span className="flex items-center gap-0.5">
                      <span>{brandName}</span>
                      <BadgeCheck className="w-3 h-3 text-blue-500 shrink-0" />
                    </span>
                    <span className="text-neutral-400 font-normal">
                      {isBn ? 'রিঅ্যাক্ট করেছে' : 'reacted'}
                    </span>
                    <span className="flex items-center gap-0.5">
                      {adminReactions.map((ar) => {
                        const meta = REACTION_META.find((m) => m.type === ar);
                        return <span key={ar}>{meta?.emoji}</span>;
                      })}
                    </span>
                  </div>
                )}

                {/* Action Bar: Reactions + Reply Button */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-900">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {REACTION_META.map((meta) => {
                      const count = reactions[meta.type] || 0;
                      const isActive = myReactions.includes(meta.type);

                      return (
                        <button
                          key={meta.type}
                          type="button"
                          onClick={() => handleToggleReaction(r.id, meta.type)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all active:scale-95 ${
                            isActive
                              ? meta.activeClass
                              : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900'
                          }`}
                          title={isBn ? meta.labelBn : meta.labelEn}
                        >
                          {renderReactionIcon(meta.type, isActive)}
                          <span className="hidden xs:inline">
                            {isBn ? meta.labelBn : meta.labelEn}
                          </span>
                          {count > 0 && (
                            <span className="font-bold tabular-nums ml-0.5">{count}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOpenReplyId(isReplying ? null : r.id);
                      setReplyText('');
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold transition-all ${
                      isReplying
                        ? 'bg-black text-white dark:bg-white dark:text-black border-transparent'
                        : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:border-black dark:hover:border-white'
                    }`}
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>{isBn ? 'উত্তর দিন' : 'Reply'}</span>
                    {replies.length > 0 && (
                      <span className="text-[10px] opacity-80">({replies.length})</span>
                    )}
                  </button>
                </div>

                {/* Inline Reply Composer */}
                {isReplying && (
                  <form
                    onSubmit={(e) => handleReplySubmit(e, r.id)}
                    className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-800 space-y-2.5 animate-in fade-in slide-in-from-top-1 duration-150"
                  >
                    <div className="text-[11px] font-bold text-neutral-500">
                      {isBn
                        ? `${r.customer_name}-এর রিভিউতে উত্তর লিখুন`
                        : `Replying to ${r.customer_name}`}
                    </div>
                    <input
                      type="text"
                      value={replyAuthorName}
                      onChange={(e) => setReplyAuthorName(e.target.value)}
                      placeholder={isBn ? 'আপনার নাম *' : 'Your Name *'}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white"
                      required
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={isBn ? 'আপনার উত্তর লিখুন...' : 'Write your reply...'}
                        className="flex-1 text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white"
                        required
                      />
                      <button
                        type="submit"
                        disabled={isSubmittingReply}
                        className="px-3.5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50 shrink-0"
                      >
                        <Send className="w-3 h-3" />
                        <span>
                          {isSubmittingReply
                            ? isBn
                              ? '...'
                              : '...'
                            : isBn
                            ? 'পাঠান'
                            : 'Send'}
                        </span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Threaded Replies List */}
                {replies.length > 0 && (
                  <div className="pl-3 sm:pl-4 border-l-2 border-neutral-200 dark:border-neutral-800 space-y-2.5 pt-1">
                    {replies.map((rep) => (
                      <div
                        key={rep.id}
                        className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                          rep.is_admin
                            ? 'bg-neutral-50 dark:bg-neutral-900/80 border-neutral-300 dark:border-neutral-700 shadow-xs'
                            : 'bg-neutral-50/40 dark:bg-neutral-900/30 border-neutral-200/70 dark:border-neutral-800/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {rep.is_admin ? (
                              <img
                                src={brandLogoUrl}
                                alt={rep.author_name}
                                className="w-5 h-5 rounded-full object-cover ring-1 ring-neutral-300 dark:ring-neutral-700 shrink-0"
                              />
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-foreground shrink-0 uppercase">
                                {rep.author_name?.trim().charAt(0) || 'U'}
                              </div>
                            )}

                            <span className="font-bold text-foreground truncate">
                              {rep.author_name}
                            </span>

                            {rep.is_admin && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-[9px] font-extrabold uppercase tracking-wider shrink-0">
                                <BadgeCheck className="w-2.5 h-2.5" />
                                <span>{isBn ? 'অফিশিয়াল' : 'Official'}</span>
                              </span>
                            )}
                          </div>

                          {rep.created_at && (
                            <span className="text-[10px] text-neutral-400 shrink-0">
                              {formatDate(rep.created_at)}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed font-bengali pl-7">
                          {rep.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
