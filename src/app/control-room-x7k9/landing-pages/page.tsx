'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { LandingPage, Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import {
  LayoutTemplate,
  Copy,
  Check,
  ExternalLink,
  Edit2,
  Trash2,
  Search,
  Eye,
  ShoppingBag,
  TrendingUp,
  Truck,
  X,
  Plus,
  Loader2,
  Power,
  Link2,
} from 'lucide-react';

interface EnrichedLandingPage extends LandingPage {
  product: {
    id: string;
    name: string;
    name_bn?: string;
    slug: string;
    sku: string;
    regular_price: number;
    sale_price?: number | null;
    stock_quantity: number;
    image_url: string;
    free_delivery?: boolean;
  } | null;
}

export default function AdminLandingPagesPage() {
  const [landingPages, setLandingPages] = useState<EnrichedLandingPage[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // 1-Click Creator Picker
  const [productSearch, setProductSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  // Search filter for existing landing pages
  const [listSearch, setListSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bannerNotice, setBannerNotice] = useState<{ slug: string; message: string } | null>(null);

  // Edit Modal state
  const [editingPage, setEditingPage] = useState<EnrichedLandingPage | null>(null);
  const [editSlug, setEditSlug] = useState('');
  const [editHeadline, setEditHeadline] = useState('');
  const [editSubheadline, setEditSubheadline] = useState('');
  const [editOfferBadge, setEditOfferBadge] = useState('');
  const [editOfferPrice, setEditOfferPrice] = useState('');
  const [editRegularPrice, setEditRegularPrice] = useState('');
  const [editFreeDelivery, setEditFreeDelivery] = useState(true);
  const [editDeliveryBannerText, setEditDeliveryBannerText] = useState('');
  const [editCtaText, setEditCtaText] = useState('');
  const [editCountdown, setEditCountdown] = useState('120');
  const [editHighlightsText, setEditHighlightsText] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  const siteOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://nstechsphere.store';

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const ts = Date.now();
      const [lpRes, prodRes] = await Promise.all([
        fetch(`/api/landing-pages?_t=${ts}`, { cache: 'no-store' }),
        fetch(`/api/products?all=true&_t=${ts}`, { cache: 'no-store' }),
      ]);
      const lpData = lpRes.ok ? await lpRes.json() : [];
      const prodData = prodRes.ok ? await prodRes.json() : [];
      setLandingPages(Array.isArray(lpData) ? lpData : []);
      setProducts(Array.isArray(prodData) ? prodData : []);
      if (Array.isArray(prodData) && prodData.length > 0 && !selectedProductId) {
        setSelectedProductId(prodData[0].id);
      }
    } finally {
      setIsLoading(false);
    }
  }, [selectedProductId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const filteredPickerProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.name_bn || '').toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const filteredPages = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    if (!q) return landingPages;
    return landingPages.filter(
      (lp) =>
        lp.slug.toLowerCase().includes(q) ||
        lp.headline.toLowerCase().includes(q) ||
        (lp.product?.name || '').toLowerCase().includes(q)
    );
  }, [landingPages, listSearch]);

  const totalViews = useMemo(
    () => landingPages.reduce((sum, lp) => sum + (lp.views_count || 0), 0),
    [landingPages]
  );
  const totalOrders = useMemo(
    () => landingPages.reduce((sum, lp) => sum + (lp.orders_count || 0), 0),
    [landingPages]
  );

  const handleCopyShortLink = async (slug: string, id: string) => {
    const fullUrl = `${siteOrigin}/p/${slug}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {}
  };

  const handleOneClickCreate = async (productIdToUse?: string) => {
    const targetId = productIdToUse || selectedProductId;
    if (!targetId) return;
    setIsCreating(true);
    try {
      const res = await fetch('/api/landing-pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: targetId }),
      });
      const created = await res.json();
      if (!res.ok) {
        alert(created.error || 'Failed to create landing page');
        return;
      }
      const shortUrl = `${siteOrigin}/p/${created.slug}`;
      try {
        await navigator.clipboard.writeText(shortUrl);
      } catch {}
      setBannerNotice({
        slug: created.slug,
        message: `Landing page created & short link copied: ${shortUrl}`,
      });
      await loadAll();
    } finally {
      setIsCreating(false);
    }
  };

  const openEditModal = (lp: EnrichedLandingPage) => {
    setEditingPage(lp);
    setEditError('');
    setEditSlug(lp.slug);
    setEditHeadline(lp.headline);
    setEditSubheadline(lp.subheadline);
    setEditOfferBadge(lp.offer_badge);
    setEditOfferPrice(lp.offer_price ? String(lp.offer_price) : '');
    setEditRegularPrice(lp.regular_price_override ? String(lp.regular_price_override) : '');
    setEditFreeDelivery(Boolean(lp.free_delivery));
    setEditDeliveryBannerText(lp.delivery_banner_text || 'সারা বাংলাদেশে হোম ডেলিভারি সম্পূর্ণ ফ্রি!');
    setEditCtaText(lp.cta_text || 'অর্ডার করুন (ক্যাশ অন ডেলিভারি)');
    setEditCountdown(String(lp.countdown_minutes ?? 120));
    setEditHighlightsText((lp.highlights || []).join('\n'));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage) return;
    setIsSavingEdit(true);
    setEditError('');
    try {
      const highlights = editHighlightsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const res = await fetch(`/api/landing-pages/${editingPage.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: editSlug.trim(),
          headline: editHeadline.trim(),
          subheadline: editSubheadline.trim(),
          offer_badge: editOfferBadge.trim(),
          offer_price: editOfferPrice.trim() ? Number(editOfferPrice) : null,
          regular_price_override: editRegularPrice.trim() ? Number(editRegularPrice) : null,
          free_delivery: editFreeDelivery,
          delivery_banner_text: editDeliveryBannerText.trim(),
          cta_text: editCtaText.trim(),
          countdown_minutes: Number(editCountdown) || 0,
          highlights,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || 'Failed to save changes');
        return;
      }
      setEditingPage(null);
      await loadAll();
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleActive = async (lp: EnrichedLandingPage) => {
    await fetch(`/api/landing-pages/${lp.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !lp.is_active }),
    });
    await loadAll();
  };

  const handleDelete = async (lp: EnrichedLandingPage) => {
    if (!window.confirm(`Delete landing page "/p/${lp.slug}"?`)) return;
    await fetch(`/api/landing-pages/${lp.id}`, { method: 'DELETE' });
    await loadAll();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-bold text-foreground mb-2">
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>Meta &amp; Google Ads High-Converting Funnel Builder</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            1-Click Ad Landing Pages
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Generate distraction-free, ultra-short link (<code className="font-mono">/p/...</code>) landing pages for any product with zero header/menu/search distractions and built-in direct checkout.
          </p>
        </div>
      </div>

      {/* Created Short Link Success Banner */}
      {bannerNotice && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-200">
            <Check className="w-4 h-4 shrink-0" />
            <span>{bannerNotice.message}</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`/p/${bannerNotice.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-extrabold"
            >
              <span>Open Live Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setBannerNotice(null)}
              className="p-1 text-emerald-700 hover:text-emerald-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 1-CLICK LANDING PAGE GENERATOR CARD */}
      <div className="p-5 sm:p-6 rounded-3xl border-2 border-black/15 dark:border-white/15 bg-white dark:bg-neutral-950 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4 text-foreground" />
          <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
            1-Click Instant Landing Page Generator
          </h2>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          {/* Searchable Product Selector */}
          <div className="relative flex-1">
            <button
              type="button"
              onClick={() => setPickerOpen((v) => !v)}
              className="w-full min-h-[48px] px-4 py-2 rounded-2xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50/70 dark:bg-neutral-900/60 flex items-center justify-between gap-3 text-left hover:border-black dark:hover:border-white transition-colors"
            >
              {selectedProduct ? (
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={selectedProduct.images?.[0]?.image_url || '/placeholder.png'}
                    alt=""
                    className="w-8 h-8 rounded-lg object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-foreground truncate">
                      {selectedProduct.name}
                    </div>
                    <div className="text-[11px] text-neutral-500">
                      {formatPrice(selectedProduct.sale_price ?? selectedProduct.regular_price)} • SKU: {selectedProduct.sku}
                    </div>
                  </div>
                </div>
              ) : (
                <span className="text-xs text-neutral-400">Select a product...</span>
              )}
              <Search className="w-4 h-4 text-neutral-400 shrink-0" />
            </button>

            {pickerOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 z-40 rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 shadow-2xl overflow-hidden">
                <div className="p-2.5 border-b border-neutral-100 dark:border-neutral-800">
                  <input
                    type="text"
                    autoFocus
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search product by name or SKU..."
                    className="w-full h-9 px-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-foreground outline-none focus:border-black dark:focus:border-white"
                  />
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-900">
                  {filteredPickerProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedProductId(p.id);
                        setPickerOpen(false);
                        setProductSearch('');
                      }}
                      className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors ${
                        p.id === selectedProductId ? 'bg-neutral-100 dark:bg-neutral-900' : ''
                      }`}
                    >
                      <img
                        src={p.images?.[0]?.image_url || '/placeholder.png'}
                        alt=""
                        className="w-9 h-9 rounded-lg object-cover border border-neutral-200 dark:border-neutral-800 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-foreground truncate">{p.name}</div>
                        <div className="text-[10.5px] text-neutral-500">
                          {formatPrice(p.sale_price ?? p.regular_price)} • Stock: {p.stock_quantity}
                        </div>
                      </div>
                      {p.id === selectedProductId && <Check className="w-4 h-4 text-foreground shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleOneClickCreate()}
            disabled={!selectedProductId || isCreating}
            className="h-[48px] px-6 rounded-2xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-xs sm:text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-md disabled:opacity-50 shrink-0"
          >
            {isCreating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>1-Click Create Landing Page</span>
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-neutral-400">
            <span>Active Ad Pages</span>
            <Link2 className="w-4 h-4 text-foreground" />
          </div>
          <div className="text-3xl font-black text-foreground mt-1">
            {landingPages.filter((lp) => lp.is_active).length}{' '}
            <span className="text-sm font-semibold text-neutral-400">/ {landingPages.length}</span>
          </div>
        </div>
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-neutral-400">
            <span>Total Ad Views</span>
            <Eye className="w-4 h-4 text-foreground" />
          </div>
          <div className="text-3xl font-black text-foreground mt-1">{totalViews}</div>
        </div>
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-neutral-400">
            <span>Landing Page Orders</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-black text-foreground mt-1">
            {totalOrders}{' '}
            <span className="text-xs font-bold text-emerald-600">
              ({totalViews > 0 ? ((totalOrders / totalViews) * 100).toFixed(1) : '0.0'}% CR)
            </span>
          </div>
        </div>
      </div>

      {/* Landing Pages List */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden shadow-subtle">
        <div className="p-4 sm:p-5 border-b border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-foreground">
            Created Ad Landing Pages ({filteredPages.length})
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
              placeholder="Filter by product or short link..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-xs outline-none focus:border-black dark:focus:border-white"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-xs text-neutral-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading landing pages...</span>
          </div>
        ) : filteredPages.length === 0 ? (
          <div className="py-16 text-center space-y-2 px-4">
            <LayoutTemplate className="w-10 h-10 mx-auto text-neutral-300" />
            <div className="text-sm font-bold text-foreground">No ad landing pages created yet</div>
            <p className="text-xs text-neutral-400 max-w-md mx-auto">
              Pick any product above and click &quot;1-Click Create Landing Page&quot; to instantly launch a standalone, short-URL conversion page for your Meta &amp; Google Ads.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Product &amp; Headline</th>
                  <th className="py-3 px-4">Short Ad Link</th>
                  <th className="py-3 px-4">Offer &amp; Delivery</th>
                  <th className="py-3 px-4">Performance</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {filteredPages.map((lp) => {
                  const displayPrice =
                    lp.offer_price || lp.product?.sale_price || lp.product?.regular_price || 0;
                  const regPrice = lp.regular_price_override || lp.product?.regular_price || 0;
                  const cr =
                    lp.views_count > 0
                      ? ((lp.orders_count / lp.views_count) * 100).toFixed(1)
                      : '0.0';

                  return (
                    <tr
                      key={lp.id}
                      className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={lp.product?.image_url || '/placeholder.png'}
                            alt=""
                            className="w-11 h-11 rounded-xl object-cover border border-neutral-200 dark:border-neutral-800 shrink-0"
                          />
                          <div className="min-w-0 max-w-[260px]">
                            <div className="font-bold text-foreground truncate">{lp.headline}</div>
                            <div className="text-[11px] text-neutral-400 truncate">
                              {lp.product?.name || 'Product'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <code className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 font-mono font-bold text-foreground">
                            /p/{lp.slug}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyShortLink(lp.slug, lp.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black text-white dark:bg-white dark:text-black text-[10.5px] font-bold hover:opacity-85 transition-opacity"
                            title="Copy full short URL for Meta/Google Ads"
                          >
                            {copiedId === lp.id ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-black text-foreground">
                          {formatPrice(displayPrice)}
                          {regPrice > displayPrice && (
                            <span className="text-[10.5px] line-through text-neutral-400 ml-1.5 font-normal">
                              {formatPrice(regPrice)}
                            </span>
                          )}
                        </div>
                        {lp.free_delivery && (
                          <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
                            <Truck className="w-3 h-3" />
                            Free Delivery
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-foreground flex items-center gap-2">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5 text-neutral-400" />
                            {lp.views_count}
                          </span>
                          <span className="text-neutral-300">•</span>
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                            <ShoppingBag className="w-3.5 h-3.5" />
                            {lp.orders_count}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-neutral-400 mt-0.5">Conv: {cr}%</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(lp)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border transition-colors ${
                            lp.is_active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                              : 'bg-neutral-100 text-neutral-500 border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800'
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          <span>{lp.is_active ? 'Live' : 'Paused'}</span>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                        <a
                          href={`/p/${lp.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center p-2 rounded-lg text-neutral-500 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                          title="Open Live Landing Page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEditModal(lp)}
                          className="inline-flex items-center justify-center p-2 rounded-lg text-neutral-500 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                          title="Customize Landing Page"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(lp)}
                          className="inline-flex items-center justify-center p-2 rounded-lg text-neutral-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                          title="Delete Landing Page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CUSTOMIZE LANDING PAGE MODAL */}
      {editingPage && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setEditingPage(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 shadow-2xl p-5 sm:p-7 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <h2 className="text-lg font-black text-foreground">Customize Ad Landing Page</h2>
                <p className="text-xs text-neutral-400">{editingPage.product?.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPage(null)}
                className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-neutral-500 hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold">
                {editError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-neutral-500 mb-1">
                  Short Link Slug (/p/...) *
                </label>
                <div className="flex items-center rounded-xl border border-neutral-300 dark:border-neutral-700 overflow-hidden bg-background">
                  <span className="px-3 text-xs font-mono text-neutral-400 bg-neutral-100 dark:bg-neutral-900 h-10 flex items-center">
                    /p/
                  </span>
                  <input
                    type="text"
                    required
                    value={editSlug}
                    onChange={(e) => setEditSlug(e.target.value)}
                    className="flex-1 h-10 px-3 text-xs font-mono font-bold bg-transparent outline-none text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-500 mb-1">
                  Offer Badge Text
                </label>
                <input
                  type="text"
                  value={editOfferBadge}
                  onChange={(e) => setEditOfferBadge(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-xs text-foreground outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-500 mb-1">
                Main Offer Headline *
              </label>
              <input
                type="text"
                required
                value={editHeadline}
                onChange={(e) => setEditHeadline(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-xs font-bold text-foreground outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-500 mb-1">
                Subheadline / Persuasive Summary
              </label>
              <textarea
                rows={2}
                value={editSubheadline}
                onChange={(e) => setEditSubheadline(e.target.value)}
                className="w-full p-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-xs text-foreground outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-neutral-500 mb-1">
                  Custom Offer Price (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editOfferPrice}
                  onChange={(e) => setEditOfferPrice(e.target.value)}
                  placeholder="Product default"
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-xs text-foreground outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-500 mb-1">
                  Crossed Regular Price (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editRegularPrice}
                  onChange={(e) => setEditRegularPrice(e.target.value)}
                  placeholder="Product default"
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-xs text-foreground outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-500 mb-1">
                  Urgency Timer (Minutes)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editCountdown}
                  onChange={(e) => setEditCountdown(e.target.value)}
                  placeholder="0 = Off"
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-xs text-foreground outline-none"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 space-y-3">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editFreeDelivery}
                  onChange={(e) => setEditFreeDelivery(e.target.checked)}
                  className="w-4 h-4 accent-black dark:accent-white"
                />
                <span className="text-xs font-bold text-foreground">
                  Enable Free Delivery (৳0 Delivery Charge on this Landing Page)
                </span>
              </label>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                  Top Free Delivery Banner Text (Shown BOLD on Mobile!)
                </label>
                <input
                  type="text"
                  value={editDeliveryBannerText}
                  onChange={(e) => setEditDeliveryBannerText(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-xs text-foreground outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-500 mb-1">
                Order CTA Button Text
              </label>
              <input
                type="text"
                value={editCtaText}
                onChange={(e) => setEditCtaText(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-xs text-foreground outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-500 mb-1">
                Key Product Highlights (1 bullet point per line)
              </label>
              <textarea
                rows={4}
                value={editHighlightsText}
                onChange={(e) => setEditHighlightsText(e.target.value)}
                className="w-full p-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-xs text-foreground outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setEditingPage(null)}
                className="px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingEdit}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-black uppercase tracking-wider disabled:opacity-50"
              >
                {isSavingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Landing Page</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
