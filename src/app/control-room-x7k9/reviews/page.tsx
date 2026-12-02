'use client';

import React, { useState, useEffect } from 'react';
import { Product, Review, ReviewReactionType } from '@/types';
import {
  Star,
  Search,
  Plus,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  X,
  ThumbsUp,
  Heart,
  Flame,
  MessageSquare,
  Send,
  BadgeCheck,
} from 'lucide-react';

const REACTION_ITEMS: {
  type: ReviewReactionType;
  label: string;
  activeClass: string;
}[] = [
  {
    type: 'like',
    label: 'Like',
    activeClass:
      'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border-blue-300 dark:border-blue-800',
  },
  {
    type: 'love',
    label: 'Love',
    activeClass:
      'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-300 dark:border-rose-800',
  },
  {
    type: 'helpful',
    label: 'Helpful',
    activeClass:
      'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800',
  },
];

const QUICK_REPLIES = [
  'ধন্যবাদ আপনার মূল্যবান রিভিউয়ের জন্য! NS TechSphere-এর সাথে থাকার জন্য কৃতজ্ঞতা।',
  'Thank you so much for your valuable feedback! We are glad you loved the product.',
  'আপনার মতামতের জন্য ধন্যবাদ! যেকোনো সাপোর্টের জন্য আমাদের হোয়াটসঅ্যাপে যোগাযোগ করতে পারেন।',
];

function getAdminToken(): string {
  try {
    const stored = localStorage.getItem('ns_admin_auth');
    if (!stored) return '';
    const parsed = JSON.parse(stored);
    return parsed?.token || '';
  } catch {
    return '';
  }
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'hidden'>('all');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

  // Admin Reply & Reaction UI State
  const [openReplyReviewId, setOpenReplyReviewId] = useState<string | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [reactingKey, setReactingKey] = useState<string | null>(null);

  // Edit / Add Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [productId, setProductId] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [isApproved, setIsApproved] = useState(true);

  const loadReviews = () => {
    fetch(`/api/reviews?all=true&_t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setReviews(Array.isArray(data) ? data : []));
  };

  useEffect(() => {
    loadReviews();
    fetch(`/api/products?all=true&_t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const productNameById = React.useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of products) {
      map[p.id] = p.name;
    }
    return map;
  }, [products]);

  const openAddModal = () => {
    setEditingReview(null);
    setCustomerName('');
    setProductId(products[0]?.id || 'prod-iphone-16-pro-max');
    setRating(5);
    setComment('');
    setIsApproved(true);
    setIsModalOpen(true);
  };

  const openEditModal = (rev: Review) => {
    setEditingReview(rev);
    setCustomerName(rev.customer_name);
    setProductId(rev.product_id);
    setRating(rev.rating);
    setComment(rev.comment);
    setIsApproved(rev.is_approved !== false);
    setIsModalOpen(true);
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !comment) return;

    if (editingReview) {
      await fetch(`/api/reviews/${editingReview.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          product_id: productId,
          rating: Number(rating),
          comment,
          is_approved: isApproved,
        }),
      });
    } else {
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          customerName,
          rating: Number(rating),
          comment,
        }),
      });
    }

    setIsModalOpen(false);
    loadReviews();
  };

  const handleToggleApproval = async (rev: Review) => {
    const nextApproved = rev.is_approved === false ? true : false;
    await fetch(`/api/reviews/${rev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_approved: nextApproved }),
    });
    loadReviews();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this customer review?')) return;
    await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    loadReviews();
  };

  const handleAdminReact = async (reviewId: string, type: ReviewReactionType) => {
    const key = `${reviewId}:${type}`;
    if (reactingKey === key) return;
    setReactingKey(key);
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': getAdminToken(),
        },
        body: JSON.stringify({
          action: 'react',
          type,
          asAdmin: true,
        }),
      });
      if (res.ok) {
        const updated: Review = await res.json();
        setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
      }
    } finally {
      setReactingKey(null);
    }
  };

  const handleAdminReplySubmit = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!adminReplyText.trim() || isSendingReply) return;

    setIsSendingReply(true);
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': getAdminToken(),
        },
        body: JSON.stringify({
          action: 'reply',
          comment: adminReplyText.trim(),
          asAdmin: true,
        }),
      });
      if (res.ok) {
        const updated: Review = await res.json();
        setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
        setAdminReplyText('');
        setOpenReplyReviewId(null);
      }
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleDeleteReply = async (reviewId: string, replyId: string) => {
    if (!confirm('Delete this reply permanently?')) return;
    const res = await fetch(`/api/reviews/${reviewId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': getAdminToken(),
      },
      body: JSON.stringify({
        action: 'delete_reply',
        replyId,
      }),
    });
    if (res.ok) {
      const updated: Review = await res.json();
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (filteredIds: string[]) => {
    if (selectedIds.length === filteredIds.length && filteredIds.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredIds);
    }
  };

  const handleBulkApproval = async (approved: boolean) => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    try {
      await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          ids: selectedIds,
          updates: { is_approved: approved },
        }),
      });
      setSelectedIds([]);
      loadReviews();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      !confirm(
        `Are you sure you want to permanently delete ${selectedIds.length} selected review(s)?`
      )
    ) {
      return;
    }
    setIsBulkProcessing(true);
    try {
      await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          ids: selectedIds,
        }),
      });
      setSelectedIds([]);
      loadReviews();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const renderReactionIcon = (type: ReviewReactionType, filled: boolean) => {
    if (type === 'like') return <ThumbsUp className={`w-3.5 h-3.5 ${filled ? 'fill-current' : ''}`} />;
    if (type === 'love') return <Heart className={`w-3.5 h-3.5 ${filled ? 'fill-current' : ''}`} />;
    return <Flame className={`w-3.5 h-3.5 ${filled ? 'fill-current' : ''}`} />;
  };

  const filtered = reviews.filter((rev) => {
    const prodName = productNameById[rev.product_id] || '';
    const matchesSearch =
      rev.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      rev.comment.toLowerCase().includes(search.toLowerCase()) ||
      rev.product_id.toLowerCase().includes(search.toLowerCase()) ||
      prodName.toLowerCase().includes(search.toLowerCase());

    const isRevApproved = rev.is_approved !== false;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'approved' && isRevApproved) ||
      (statusFilter === 'hidden' && !isRevApproved);

    const matchesRating = ratingFilter === 'all' || rev.rating === ratingFilter;

    return matchesSearch && matchesStatus && matchesRating;
  });

  const isAllSelected = filtered.length > 0 && selectedIds.length === filtered.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Customer Reviews Moderation
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            React and reply officially as <strong className="text-foreground">NS TechSphere</strong>, moderate customer replies, and manage ratings.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Review</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-2 p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 w-full sm:w-72">
            <Search className="w-4 h-4 text-neutral-400 ml-2 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer, comment, product..."
              className="text-xs bg-transparent text-foreground outline-none w-full"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="text-xs bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl px-3 py-2 text-foreground outline-none cursor-pointer"
          >
            <option value="all">All Statuses ({reviews.length})</option>
            <option value="approved">
              Approved / Live ({reviews.filter((r) => r.is_approved !== false).length})
            </option>
            <option value="hidden">
              Hidden / Draft ({reviews.filter((r) => r.is_approved === false).length})
            </option>
          </select>

          <select
            value={ratingFilter}
            onChange={(e) =>
              setRatingFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="text-xs bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl px-3 py-2 text-foreground outline-none cursor-pointer"
          >
            <option value="all">All Ratings</option>
            <option value="5">★★★★★ (5 Stars)</option>
            <option value="4">★★★★☆ (4 Stars)</option>
            <option value="3">★★★☆☆ (3 Stars)</option>
            <option value="2">★★☆☆☆ (2 Stars)</option>
            <option value="1">★☆☆☆☆ (1 Star)</option>
          </select>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={() => handleSelectAll(filtered.map((r) => r.id))}
              className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white"
            />
            <span>Select All ({filtered.length})</span>
          </label>

          {selectedIds.length > 0 && (
            <button
              onClick={() => setSelectedIds([])}
              className="text-[11px] text-neutral-400 underline hover:text-foreground"
            >
              Clear ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Floating Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="sticky top-20 z-30 p-3 sm:px-5 sm:py-3.5 rounded-2xl bg-black/90 dark:bg-white/95 text-white dark:text-black backdrop-blur-md shadow-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="w-6 h-6 rounded-full bg-white/20 dark:bg-black/10 flex items-center justify-center text-[11px]">
              {selectedIds.length}
            </span>
            <span>Reviews Selected</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkApproval(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Hide selected reviews from the storefront"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Hide (Unapprove)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkApproval(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Unhide and publish selected reviews"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Unhide (Approve)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 text-red-300 dark:bg-red-500/10 dark:text-red-600 hover:bg-red-500/30 text-xs font-bold transition-colors disabled:opacity-50"
              title="Permanently delete selected reviews"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.length})</span>
            </button>

            <button
              onClick={() => setSelectedIds([])}
              className="p-1.5 rounded-xl hover:bg-white/10 dark:hover:bg-black/10 text-neutral-400 hover:text-white dark:hover:text-black transition-colors"
              title="Deselect All"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Review Cards List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-400 text-xs">
            No customer reviews found matching your search or filters.
          </div>
        ) : (
          filtered.map((rev) => {
            const isSelected = selectedIds.includes(rev.id);
            const isApproved = rev.is_approved !== false;
            const reactions = rev.reactions || { like: 0, love: 0, helpful: 0, admin_reactions: [] };
            const adminReactions = reactions.admin_reactions || [];
            const replies = rev.replies || [];
            const isReplying = openReplyReviewId === rev.id;
            const prodTitle = productNameById[rev.product_id];

            return (
              <div
                key={rev.id}
                className={`p-5 rounded-2xl border transition-all space-y-3.5 relative ${
                  isSelected
                    ? 'border-black dark:border-white bg-neutral-50 dark:bg-neutral-900/80 shadow-md'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelect(rev.id)}
                      aria-label={`Select review by ${rev.customer_name}`}
                      className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-foreground">{rev.customer_name}</span>
                        <span className="text-neutral-400">•</span>
                        <span className="text-neutral-400">
                          {new Date(rev.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <span className="text-[11px] text-neutral-500 block mt-0.5 truncate">
                        {prodTitle ? (
                          <>
                            <span className="font-semibold text-foreground/80">{prodTitle}</span>{' '}
                            <span className="font-mono text-[10px] text-neutral-400">
                              ({rev.product_id})
                            </span>
                          </>
                        ) : (
                          <span className="font-mono text-[10px] text-neutral-400">
                            Product: {rev.product_id}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Rating Stars & Status Badge */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-neutral-300 dark:text-neutral-700'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => handleToggleApproval(rev)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors inline-flex items-center gap-1 ${
                        isApproved
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                          : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-400 border-neutral-300 dark:border-neutral-700'
                      }`}
                      title={isApproved ? 'Click to Hide (Unapprove)' : 'Click to Unhide (Approve)'}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isApproved ? 'bg-emerald-500' : 'bg-neutral-400'
                        }`}
                      />
                      <span>{isApproved ? 'Approved' : 'Hidden'}</span>
                    </button>
                  </div>
                </div>

                {/* Review Comment */}
                <p className="text-xs sm:text-[13px] text-neutral-700 dark:text-neutral-300 leading-relaxed pl-7 font-bengali">
                  {rev.comment}
                </p>

                {/* Official NS TechSphere Reactions + Reply Trigger Bar */}
                <div className="pl-7 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-900">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mr-1">
                      React as NS TechSphere:
                    </span>
                    {REACTION_ITEMS.map((item) => {
                      const isAdminActive = adminReactions.includes(item.type);
                      const count = reactions[item.type] || 0;
                      const busy = reactingKey === `${rev.id}:${item.type}`;

                      return (
                        <button
                          key={item.type}
                          type="button"
                          disabled={busy}
                          onClick={() => handleAdminReact(rev.id, item.type)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all active:scale-95 disabled:opacity-60 ${
                            isAdminActive
                              ? item.activeClass
                              : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900'
                          }`}
                          title={
                            isAdminActive
                              ? `Remove NS TechSphere ${item.label} reaction`
                              : `React with ${item.label} as NS TechSphere`
                          }
                        >
                          {renderReactionIcon(item.type, isAdminActive)}
                          <span>{item.label}</span>
                          {count > 0 && <span className="font-bold tabular-nums">{count}</span>}
                          {isAdminActive && <BadgeCheck className="w-3 h-3 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenReplyReviewId(isReplying ? null : rev.id);
                        setAdminReplyText('');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all border ${
                        isReplying
                          ? 'bg-black text-white dark:bg-white dark:text-black border-transparent'
                          : 'border-neutral-300 dark:border-neutral-700 text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900'
                      }`}
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Reply as NS TechSphere</span>
                      {replies.length > 0 && (
                        <span className="opacity-75">({replies.length})</span>
                      )}
                    </button>

                    <button
                      onClick={() => handleToggleApproval(rev)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isApproved
                          ? 'text-neutral-400 hover:text-amber-500 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                          : 'text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                      }`}
                      title={isApproved ? 'Hide from storefront' : 'Unhide / Publish to storefront'}
                    >
                      {isApproved ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      onClick={() => openEditModal(rev)}
                      className="p-1.5 text-neutral-400 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg transition-colors"
                      title="Edit Review"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDelete(rev.id)}
                      className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                      title="Delete Review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Admin Official Reply Box */}
                {isReplying && (
                  <form
                    onSubmit={(e) => handleAdminReplySubmit(e, rev.id)}
                    className="ml-7 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-800 space-y-3 animate-in fade-in slide-in-from-top-1 duration-150"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                        <img
                          src="/images/ns-logo.jpg"
                          alt="NS TechSphere"
                          className="w-5 h-5 rounded-full object-cover ring-1 ring-neutral-300 dark:ring-neutral-700"
                        />
                        <span>Replying officially as NS TechSphere</span>
                        <BadgeCheck className="w-3.5 h-3.5 text-blue-500" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenReplyReviewId(null)}
                        className="text-neutral-400 hover:text-foreground"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Quick Reply Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_REPLIES.map((tpl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setAdminReplyText(tpl)}
                          className="px-2.5 py-1 rounded-full bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-[10px] text-neutral-600 dark:text-neutral-300 hover:border-black dark:hover:border-white transition-colors truncate max-w-[260px]"
                        >
                          {tpl}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <textarea
                        value={adminReplyText}
                        onChange={(e) => setAdminReplyText(e.target.value)}
                        rows={2}
                        placeholder="Write official response as NS TechSphere..."
                        className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none resize-none focus:border-black dark:focus:border-white font-bengali"
                        required
                      />
                      <button
                        type="submit"
                        disabled={isSendingReply || !adminReplyText.trim()}
                        className="px-4 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:opacity-90 disabled:opacity-50 shrink-0 self-end sm:self-stretch"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isSendingReply ? 'Sending...' : 'Send Reply'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Existing Replies Thread */}
                {replies.length > 0 && (
                  <div className="ml-7 pl-4 border-l-2 border-neutral-200 dark:border-neutral-800 space-y-2">
                    {replies.map((rep) => (
                      <div
                        key={rep.id}
                        className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                          rep.is_admin
                            ? 'bg-neutral-50 dark:bg-neutral-900/70 border-neutral-300 dark:border-neutral-700'
                            : 'bg-neutral-50/40 dark:bg-neutral-900/30 border-neutral-200/70 dark:border-neutral-800/70'
                        }`}
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {rep.is_admin ? (
                              <img
                                src="/images/ns-logo.jpg"
                                alt={rep.author_name}
                                className="w-4 h-4 rounded-full object-cover ring-1 ring-neutral-300 dark:ring-neutral-700 shrink-0"
                              />
                            ) : (
                              <div className="w-4 h-4 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-[9px] font-bold text-foreground shrink-0 uppercase">
                                {rep.author_name?.trim().charAt(0) || 'U'}
                              </div>
                            )}
                            <span className="font-bold text-foreground">{rep.author_name}</span>
                            {rep.is_admin && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-[9px] font-extrabold uppercase tracking-wider">
                                <BadgeCheck className="w-2.5 h-2.5" />
                                <span>Official</span>
                              </span>
                            )}
                            <span className="text-[10px] text-neutral-400">
                              {new Date(rep.created_at).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed font-bengali pl-6">
                            {rep.comment}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteReply(rev.id, rep.id)}
                          className="p-1 text-neutral-400 hover:text-red-500 rounded-lg transition-colors shrink-0"
                          title="Delete Reply"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md liquid-glass-elevated border border-neutral-300 dark:border-neutral-800 rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-200 dark:border-neutral-800">
              <h2 className="text-sm font-bold text-foreground">
                {editingReview ? 'Edit Customer Review' : 'Add New Review / Testimonial'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReview} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Target Product *
                </label>
                {products.length > 0 ? (
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                    required
                  >
                    {!products.some((p) => p.id === productId) && productId && (
                      <option value={productId}>{productId}</option>
                    )}
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.id})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    placeholder="e.g. prod-iphone-16-pro-max"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
                    required
                  />
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Rating (Stars) *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-neutral-300 dark:text-neutral-700'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-foreground ml-2">{rating} / 5</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Review Comment *
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none resize-none"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="approval-checkbox"
                  checked={isApproved}
                  onChange={(e) => setIsApproved(e.target.checked)}
                  className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white"
                />
                <label
                  htmlFor="approval-checkbox"
                  className="text-xs font-medium text-foreground cursor-pointer select-none"
                >
                  Approved (Visible on product storefront)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
                >
                  {editingReview ? 'Save Changes' : 'Create Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
