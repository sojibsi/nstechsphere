'use client';

import React, { useState, useEffect } from 'react';
import { Product } from '@/types';
import {
  Boxes,
  Plus,
  Minus,
  AlertTriangle,
  Search,
  Check,
  Eye,
  EyeOff,
  Trash2,
  X,
} from 'lucide-react';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [adjustingId, setAdjustingId] = useState<string | null>(null);
  const [adjustmentAmount, setAdjustmentAmount] = useState<number>(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

  const loadData = () => {
    fetch(`/api/products?all=true&_t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setProducts(Array.isArray(data) ? data : []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdjustStock = async (product: Product) => {
    const newStock = Math.max(0, product.stock_quantity + adjustmentAmount);
    await fetch(`/api/products/${product.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock_quantity: newStock }),
    });
    setAdjustingId(null);
    setAdjustmentAmount(0);
    loadData();
  };

  const handleToggleVisibility = async (p: Product) => {
    const nextStatus = p.status === 'published' ? 'draft' : 'published';
    await fetch(`/api/products/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this product?')) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    loadData();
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

  const handleBulkStatus = async (status: 'published' | 'draft') => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    try {
      await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          ids: selectedIds,
          updates: { status },
        }),
      });
      setSelectedIds([]);
      loadData();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkStock = async (newStock: number) => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    try {
      await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          ids: selectedIds,
          updates: { stock_quantity: newStock },
        }),
      });
      setSelectedIds([]);
      loadData();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      !confirm(
        `Are you sure you want to permanently delete ${selectedIds.length} selected item(s)?`
      )
    ) {
      return;
    }
    setIsBulkProcessing(true);
    try {
      await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          ids: selectedIds,
        }),
      });
      setSelectedIds([]);
      loadData();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const isAllSelected = filtered.length > 0 && selectedIds.length === filtered.length;

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
          Inventory Control & Stock Adjustments
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Monitor warehouse stock, control visibility, and batch adjust quantities.
        </p>
      </div>

      {/* Search & Active Selection Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 max-w-sm w-full">
          <Search className="w-4 h-4 text-neutral-400 ml-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inventory by title or SKU..."
            className="text-xs bg-transparent text-foreground outline-none w-full"
          />
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
            <span>{selectedIds.length} of {filtered.length} selected</span>
            <button
              onClick={() => setSelectedIds([])}
              className="text-[11px] underline hover:text-foreground ml-1"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Floating Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="sticky top-20 z-30 p-3 sm:px-5 sm:py-3.5 rounded-2xl bg-black/90 dark:bg-white/95 text-white dark:text-black backdrop-blur-md shadow-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="w-6 h-6 rounded-full bg-white/20 dark:bg-black/10 flex items-center justify-center text-[11px]">
              {selectedIds.length}
            </span>
            <span>Items Selected</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatus('draft')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Hide all selected items from storefront"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Hide (Draft)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatus('published')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Unhide all selected items"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Unhide (Publish)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStock(25)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Set stock to 25 units"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Set In Stock (25)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStock(0)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 dark:bg-amber-500/10 dark:text-amber-700 hover:bg-amber-500/30 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Set stock to 0 units (Out of Stock)"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Out of Stock (0)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 text-red-300 dark:bg-red-500/10 dark:text-red-600 hover:bg-red-500/30 text-xs font-bold transition-colors disabled:opacity-50"
              title="Delete selected items"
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

      {/* Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-semibold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3 px-4 w-10 text-center">
                <input
                  type="checkbox"
                  aria-label="Select all inventory items"
                  checked={isAllSelected}
                  onChange={() => handleSelectAll(filtered.map((p) => p.id))}
                  className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white"
                />
              </th>
              <th className="py-3 px-4">Device Name</th>
              <th className="py-3 px-4">SKU</th>
              <th className="py-3 px-4">Current Stock</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {filtered.map((product) => {
              const isSelected = selectedIds.includes(product.id);
              const isLow = product.stock_quantity < 10;
              const isEditing = adjustingId === product.id;
              const isPublished = product.status === 'published';

              return (
                <tr
                  key={product.id}
                  className={`transition-colors ${
                    isSelected
                      ? 'bg-neutral-100/70 dark:bg-neutral-900/60'
                      : 'hover:bg-neutral-50/50 dark:hover:bg-neutral-900/30'
                  }`}
                >
                  <td className="py-3.5 px-4 text-center">
                    <input
                      type="checkbox"
                      aria-label={`Select ${product.name}`}
                      checked={isSelected}
                      onChange={() => handleToggleSelect(product.id)}
                      className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white"
                    />
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-foreground">
                    <div className="flex items-center gap-2">
                      <img
                        src={product.images[0]?.image_url || '/placeholder.png'}
                        alt=""
                        className="w-8 h-8 rounded-lg object-cover border border-neutral-200 dark:border-neutral-800 shrink-0"
                      />
                      <span>{product.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-neutral-400">{product.sku}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`font-bold inline-flex items-center gap-1.5 ${
                        isLow ? 'text-red-500' : 'text-foreground'
                      }`}
                    >
                      {isLow && <AlertTriangle className="w-3.5 h-3.5" />}
                      <span>{product.stock_quantity} units</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => handleToggleVisibility(product)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors inline-flex items-center gap-1 ${
                        isPublished
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                          : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-400 border-neutral-300 dark:border-neutral-700'
                      }`}
                      title={isPublished ? 'Click to Hide (Draft)' : 'Click to Unhide (Publish)'}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isPublished ? 'bg-emerald-500' : 'bg-neutral-400'}`} />
                      <span>{product.status}</span>
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-1.5">
                    {isEditing ? (
                      <div className="inline-flex items-center gap-2">
                        <input
                          type="number"
                          value={adjustmentAmount}
                          onChange={(e) => setAdjustmentAmount(Number(e.target.value))}
                          placeholder="+/-"
                          className="w-16 px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 bg-background text-xs font-mono outline-none"
                        />
                        <button
                          onClick={() => handleAdjustStock(product)}
                          className="px-2.5 py-1 rounded bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setAdjustingId(null)}
                          className="text-[11px] text-neutral-400 hover:text-foreground"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setAdjustingId(product.id);
                            setAdjustmentAmount(5);
                          }}
                          className="px-2.5 py-1 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-xs font-semibold"
                        >
                          Adjust
                        </button>
                        <button
                          onClick={() => handleToggleVisibility(product)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isPublished
                              ? 'text-neutral-400 hover:text-amber-500 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                              : 'text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                          }`}
                          title={isPublished ? 'Hide from store' : 'Unhide / Publish to store'}
                        >
                          {isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
