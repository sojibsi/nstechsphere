'use client';

import React, { useState, useEffect } from 'react';
import { Review } from '@/types';
import {
  Star,
  Search,
  Plus,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  X,
  CheckCircle2,
  AlertCircle,
  Filter,
} from 'lucide-react';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'hidden'>('all');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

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
  }, []);

  const openAddModal = () => {
    setEditingReview(null);
    setCustomerName('');
    setProductId('prod-iphone-16-pro-max');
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

  const filtered = reviews.filter((rev) => {
    const matchesSearch =
      rev.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      rev.comment.toLowerCase().includes(search.toLowerCase()) ||
      rev.product_id.toLowerCase().includes(search.toLowerCase());

    const isRevApproved = rev.is_approved !== false;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'approved' && isRevApproved) ||
      (statusFilter === 'hidden' && !isRevApproved);

    const matchesRating =
      ratingFilter === 'all' || rev.rating === ratingFilter;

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
            Review customer feedback, edit testimonials, hide/unhide, and moderate ratings.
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
          {/* Search Box */}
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

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="text-xs bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl px-3 py-2 text-foreground outline-none cursor-pointer"
          >
            <option value="all">All Statuses ({reviews.length})</option>
            <option value="approved">Approved / Live ({reviews.filter((r) => r.is_approved !== false).length})</option>
            <option value="hidden">Hidden / Draft ({reviews.filter((r) => r.is_approved === false).length})</option>
          </select>

          {/* Rating Filter */}
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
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

        {/* Master Select All and Clear */}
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
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-400 text-xs">
            No customer reviews found matching your search or filters.
          </div>
        ) : (
          filtered.map((rev) => {
            const isSelected = selectedIds.includes(rev.id);
            const isApproved = rev.is_approved !== false;

            return (
              <div
                key={rev.id}
                className={`p-5 rounded-2xl border transition-all space-y-3 relative ${
                  isSelected
                    ? 'border-black dark:border-white bg-neutral-50 dark:bg-neutral-900/80 shadow-md'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950'
                }`}
              >
                <div className="flex items-start justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelect(rev.id)}
                      aria-label={`Select review by ${rev.customer_name}`}
                      className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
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
                      <span className="font-mono text-[10px] text-neutral-400 block mt-0.5">
                        Product: {rev.product_id}
                      </span>
                    </div>
                  </div>

                  {/* Rating Stars & Status Badge */}
                  <div className="flex items-center gap-3">
                    <div className="flex text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300 dark:text-neutral-700'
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
                      <span className={`w-1.5 h-1.5 rounded-full ${isApproved ? 'bg-emerald-500' : 'bg-neutral-400'}`} />
                      <span>{isApproved ? 'Approved' : 'Hidden'}</span>
                    </button>
                  </div>
                </div>

                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed pl-7">
                  {rev.comment}
                </p>

                {/* Footer with Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-900 text-[11px] pl-7">
                  <span className="text-neutral-400 font-mono text-[10px]">
                    ID: {rev.id}
                  </span>

                  <div className="flex items-center gap-1.5">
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
                  Target Product ID *
                </label>
                <input
                  type="text"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  placeholder="e.g. prod-iphone-16-pro-max"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
                  required
                />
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
                  <span className="text-xs font-bold text-foreground ml-2">
                    {rating} / 5
                  </span>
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
