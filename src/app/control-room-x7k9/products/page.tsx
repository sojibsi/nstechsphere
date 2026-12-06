'use client';

import React, { useState, useEffect } from 'react';
import { Product, Category, Brand } from '@/types';
import { formatPrice } from '@/lib/utils';
import { ProductMediaUploader } from '@/components/admin/ProductMediaUploader';
import { FormattedProductDescription } from '@/components/storefront/FormattedProductDescription';
import {
  Plus,
  Trash2,
  Edit2,
  Copy,
  Download,
  Search,
  Check,
  X,
  Eye,
  EyeOff,
  CheckSquare,
  Square,
  Globe,
  Tag,
  Layers,
  Smartphone,
  Monitor,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Truck,
  Link2,
  ExternalLink,
} from 'lucide-react';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [busyIds, setBusyIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [quickLandingToast, setQuickLandingToast] = useState<{ slug: string; productName: string } | null>(null);

  const handleQuickCreateLanding = async (product: Product) => {
    setBusyIds((prev) => [...prev, product.id]);
    try {
      const res = await fetch('/api/landing-pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id }),
      });
      const data = await res.json();
      if (res.ok && data.slug) {
        const shortUrl = `${window.location.origin}/p/${data.slug}`;
        try {
          await navigator.clipboard.writeText(shortUrl);
        } catch {}
        setQuickLandingToast({ slug: data.slug, productName: product.name });
        setTimeout(() => setQuickLandingToast(null), 9000);
      } else {
        alert(data.error || 'Could not create landing page');
      }
    } catch {
      alert('Network error while creating landing page');
    } finally {
      setBusyIds((prev) => prev.filter((id) => id !== product.id));
    }
  };

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState<'details' | 'seo'>('details');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State - Details
  const [name, setName] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [sku, setSku] = useState('');
  const [regularPrice, setRegularPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [stock, setStock] = useState('10');
  const [brandId, setBrandId] = useState('');
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [primaryCategoryId, setPrimaryCategoryId] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [expandedCatIds, setExpandedCatIds] = useState<string[]>([]);
  const [warranty, setWarranty] = useState('1 Year Official Brand Warranty');
  const [isFeatured, setIsFeatured] = useState(false);
  const [chargeDelivery, setChargeDelivery] = useState(true);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [showDescriptionPreview, setShowDescriptionPreview] = useState(false);

  // Form State - Professional SEO Suite
  const [slug, setSlug] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const loadData = async () => {
    setIsLoading(true);
    const ts = Date.now();
    try {
      const [prods, cats, brs] = await Promise.all([
        fetch(`/api/products?all=true&_t=${ts}`, { cache: 'no-store' }).then((r) => r.json()),
        fetch(`/api/categories?all=true&_t=${ts}`, { cache: 'no-store' }).then((r) => r.json()),
        fetch(`/api/brands?all=true&_t=${ts}`, { cache: 'no-store' }).then((r) => r.json()),
      ]);
      setProducts(Array.isArray(prods) ? prods : []);
      setCategories(Array.isArray(cats) ? cats : []);
      setBrands(Array.isArray(brs) ? brs : []);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setActiveModalTab('details');
    setName('');
    setNameBn('');
    setSku(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
    setRegularPrice('');
    setSalePrice('');
    setStock('10');
    setBrandId(brands[0]?.id || '');
    
    const defaultCatId = categories[0]?.id || '';
    setSelectedCategoryIds(defaultCatId ? [defaultCatId] : []);
    setPrimaryCategoryId(defaultCatId);

    setWarranty('1 Year Official Warranty');
    setIsFeatured(false);
    setChargeDelivery(true);
    setShowDescriptionPreview(false);
    setImageUrls([]);
    setVideoUrl('');
    setDescription('');

    // SEO defaults
    setSlug('');
    setSeoTitle('');
    setSeoDescription('');
    setTagsInput('');
    setTags(['electronics', 'gadgets', 'authentic']);
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setActiveModalTab('details');
    setName(p.name);
    setNameBn(p.name_bn || '');
    setSku(p.sku);
    setRegularPrice(String(p.regular_price));
    setSalePrice(p.sale_price ? String(p.sale_price) : '');
    setStock(String(p.stock_quantity));
    setBrandId(p.brand_id || '');

    const catIds = (p.categories || []).map((c) => c.id);
    setSelectedCategoryIds(catIds.length > 0 ? catIds : (categories[0]?.id ? [categories[0]?.id] : []));
    setPrimaryCategoryId(catIds[0] || categories[0]?.id || '');

    setWarranty(p.warranty || '');
    setIsFeatured(p.is_featured);
    setChargeDelivery(!p.free_delivery);
    setShowDescriptionPreview(false);
    setImageUrls((p.images || []).map((img) => img.image_url).filter(Boolean));
    setVideoUrl(p.video_url || '');
    setDescription(p.full_description || '');

    // SEO
    setSlug(p.slug || generateSlug(p.name));
    setSeoTitle(p.seo_title || `${p.name} - Price in Bangladesh | NS TechSphere`);
    setSeoDescription(
      p.seo_description ||
      (p.short_description
        ? p.short_description
        : `Buy authentic ${p.name} at best price in Bangladesh from NS TechSphere with ${p.warranty || 'official brand warranty'}.`)
    );
    setTags(p.tags || []);
    setTagsInput((p.tags || []).join(', '));
    setIsModalOpen(true);
  };

  const handleToggleCategory = (catId: string) => {
    setSelectedCategoryIds((prev) => {
      let next: string[];
      if (prev.includes(catId)) {
        next = prev.filter((id) => id !== catId);
        // If we unchecked primary, reassign primary to first remaining
        if (primaryCategoryId === catId) {
          setPrimaryCategoryId(next[0] || '');
        }
      } else {
        next = [...prev, catId];
        if (!primaryCategoryId) {
          setPrimaryCategoryId(catId);
        }
      }
      return next;
    });
  };

  const handleAutoFillSEO = () => {
    if (!name) return;
    const finalSlug = slug || generateSlug(name);
    setSlug(finalSlug);

    const brandName = brands.find((b) => b.id === brandId)?.name || 'Authentic';
    const computedTitle = `${name} - Best Price in BD | NS TechSphere`;
    setSeoTitle(computedTitle.slice(0, 60));

    const priceText = salePrice ? `৳${Number(salePrice).toLocaleString()}` : regularPrice ? `৳${Number(regularPrice).toLocaleString()}` : '';
    const computedDesc = description
      ? description.slice(0, 155)
      : `Buy 100% genuine ${name} ${priceText ? `at ${priceText}` : ''} in Bangladesh from NS TechSphere. Genuine warranty, fast Dhaka delivery & Cash on Delivery.`;
    setSeoDescription(computedDesc.slice(0, 160));

    const suggestedTags = Array.from(
      new Set([
        ...tags,
        brandName.toLowerCase(),
        'bangladesh',
        'price in bd',
        'tech store',
        ...(categories.filter((c) => selectedCategoryIds.includes(c.id)).map((c) => c.slug)),
      ])
    ).filter(Boolean);
    setTags(suggestedTags);
    setTagsInput(suggestedTags.join(', '));
  };

  const handleTagsInputChange = (value: string) => {
    setTagsInput(value);
    const parsed = value
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);
    setTags(Array.from(new Set(parsed)));
  };

  const handleAddKeywordTag = (tag: string) => {
    if (!tags.includes(tag.toLowerCase())) {
      const next = [...tags, tag.toLowerCase()];
      setTags(next);
      setTagsInput(next.join(', '));
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const next = tags.filter((t) => t !== tagToRemove);
    setTags(next);
    setTagsInput(next.join(', '));
  };

  const findCategoryById = (id: string, list: Category[] = categories): Category | undefined => {
    for (const cat of list) {
      if (cat.id === id) return cat;
      if (cat.subcategories && cat.subcategories.length > 0) {
        const found = findCategoryById(id, cat.subcategories);
        if (found) return found;
      }
    }
    return undefined;
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !regularPrice || !sku) return;

    const assignedCategories = selectedCategoryIds
      .map((id) => findCategoryById(id))
      .filter(Boolean) as Category[];

    // Ensure primary category is ordered first
    if (primaryCategoryId) {
      assignedCategories.sort((a, b) => (a.id === primaryCategoryId ? -1 : b.id === primaryCategoryId ? 1 : 0));
    }

    const finalSlug = slug.trim() ? generateSlug(slug) : generateSlug(name);

    const payload = {
      name,
      name_bn: nameBn || name,
      slug: finalSlug,
      sku,
      regular_price: Number(regularPrice),
      sale_price: salePrice ? Number(salePrice) : null,
      stock_quantity: Number(stock),
      brand_id: brandId || undefined,
      warranty,
      is_featured: isFeatured,
      free_delivery: !chargeDelivery,
      full_description: description,
      full_description_bn: description,
      short_description: seoDescription || description.slice(0, 150),
      seo_title: seoTitle || `${name} | NS TechSphere`,
      seo_description: seoDescription || description.slice(0, 160),
      tags: tags.length > 0 ? tags : ['electronics', 'nstechsphere'],
      video_url: videoUrl.trim() || '',
      images:
        imageUrls.length > 0
          ? imageUrls.map((url, idx) => ({
              id: `img-${Date.now()}-${idx}`,
              product_id: editingProduct?.id || '',
              image_url: url,
              alt_text: name,
              is_primary: idx === 0,
              sort_order: idx + 1,
            }))
          : [
              {
                id: `img-${Date.now()}`,
                product_id: editingProduct?.id || '',
                image_url:
                  'https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=800&auto=format&fit=crop',
                alt_text: name,
                is_primary: true,
                sort_order: 1,
              },
            ],
      categories: assignedCategories,
    };

    setIsSaving(true);
    try {
      const res = editingProduct
        ? await fetch(`/api/products/${editingProduct.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || 'Failed to save product. Please try again.');
        return;
      }

      const saved = await res.json();
      setProducts((prev) =>
        editingProduct
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [saved, ...prev]
      );
      setIsModalOpen(false);
    } catch {
      alert('Network error while saving product. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (busyIds.includes(id)) return;
    if (!confirm('Are you sure you want to permanently delete this product?')) return;
    setBusyIds((prev) => [...prev, id]);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        cache: 'no-store',
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || 'Failed to delete product. Please try again.');
        return;
      }
      const data = await res.json();
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      if (Array.isArray(data?.products)) {
        setProducts(data.products);
      } else {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch {
      alert('Network error while deleting product. Please try again.');
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleToggleVisibility = async (p: Product) => {
    if (busyIds.includes(p.id)) return;
    const nextStatus = p.status === 'published' ? 'draft' : 'published';
    setBusyIds((prev) => [...prev, p.id]);
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || 'Failed to update product visibility.');
        return;
      }
      const updated = await res.json();
      setProducts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== p.id));
    }
  };

  const handleToggleDeliveryCharge = async (p: Product) => {
    if (busyIds.includes(p.id)) return;
    const nextFreeDelivery = !p.free_delivery;
    setBusyIds((prev) => [...prev, p.id]);
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ free_delivery: nextFreeDelivery }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || 'Failed to update delivery charge setting.');
        return;
      }
      const updated = await res.json();
      setProducts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== p.id));
    }
  };

  const handleBulkDeliveryCharge = async (freeDelivery: boolean) => {
    if (selectedIds.length === 0 || isBulkProcessing) return;
    setIsBulkProcessing(true);
    try {
      const res = await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          ids: selectedIds,
          updates: { free_delivery: freeDelivery },
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || 'Failed to update delivery charge for selected products.');
        return;
      }
      const data = await res.json();
      setSelectedIds([]);
      if (Array.isArray(data?.products)) {
        setProducts(data.products);
      } else {
        await loadData();
      }
    } finally {
      setIsBulkProcessing(false);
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

  const handleBulkStatus = async (status: 'published' | 'draft') => {
    if (selectedIds.length === 0 || isBulkProcessing) return;
    setIsBulkProcessing(true);
    try {
      const res = await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          ids: selectedIds,
          updates: { status },
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || 'Failed to update selected products.');
        return;
      }
      const data = await res.json();
      setSelectedIds([]);
      if (Array.isArray(data?.products)) {
        setProducts(data.products);
      } else {
        await loadData();
      }
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0 || isBulkProcessing) return;
    if (
      !confirm(
        `Are you sure you want to permanently delete ${selectedIds.length} selected product(s)?`
      )
    ) {
      return;
    }
    setIsBulkProcessing(true);
    try {
      const res = await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          ids: selectedIds,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || 'Failed to delete selected products.');
        return;
      }
      const data = await res.json();
      setSelectedIds([]);
      if (Array.isArray(data?.products)) {
        setProducts(data.products);
      } else {
        await loadData();
      }
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleDuplicate = async (p: Product) => {
    if (busyIds.includes(p.id)) return;
    setBusyIds((prev) => [...prev, p.id]);
    try {
      const payload = {
        ...p,
        name: `${p.name} (Copy)`,
        name_bn: `${p.name_bn || p.name} (কপি)`,
        sku: `${p.sku}-CPY`,
        slug: `${p.slug}-copy-${Date.now().toString().slice(-4)}`,
      };
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        setProducts((prev) => [created, ...prev]);
      }
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== p.id));
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'SKU', 'Categories', 'Regular Price', 'Sale Price', 'Stock', 'Brand', 'SEO Title', 'Status'];
    const rows = products.map((p) => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      p.sku,
      `"${(p.categories || []).map((c) => c.name).join(', ')}"`,
      p.regular_price,
      p.sale_price || '',
      p.stock_quantity,
      `"${p.brand?.name || ''}"`,
      `"${(p.seo_title || '').replace(/"/g, '""')}"`,
      p.status,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `nstechsphere_products_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      (p.brand?.name || '').toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === 'all' ||
      (p.categories || []).some((c) => c.id === categoryFilter || c.slug === categoryFilter);

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Product Catalog Management</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-200 dark:border-emerald-800">
              SEO Ready
            </span>
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage electronic devices, assign multi-categories, and optimize Google SERP snippet previews.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-smooth shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 max-w-xl w-full">
          {/* Search Box */}
          {quickLandingToast && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
              <Link2 className="w-4 h-4 shrink-0" />
              <span>
                Ad Landing Page ready for <strong>{quickLandingToast.productName}</strong>! Short link copied:{' '}
                <code className="px-1.5 py-0.5 rounded bg-white dark:bg-black font-mono">
                  /p/{quickLandingToast.slug}
                </code>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`/p/${quickLandingToast.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-[11px] font-extrabold"
              >
                <span>Open Live</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => setQuickLandingToast(null)}
                className="p-1 text-emerald-700 hover:text-emerald-900"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-neutral-400 ml-2 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product title, SKU, or brand..."
              className="text-xs bg-transparent text-foreground outline-none w-full"
            />
          </div>

          {/* Category Filter Dropdown */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shrink-0">
            <Layers className="w-3.5 h-3.5 text-neutral-400 ml-1.5 shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs bg-transparent text-foreground outline-none font-medium pr-2 cursor-pointer"
            >
              <option value="all">All Categories ({products.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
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
              title="Hide all selected products from the storefront"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Hide (Draft)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatus('published')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Unhide and publish all selected products to the storefront"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Unhide (Publish)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkDeliveryCharge(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Turn Delivery Charge ON for all selected products"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Delivery ON</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkDeliveryCharge(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-700 hover:bg-emerald-500/30 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Turn Delivery Charge OFF (Free Delivery) for all selected products"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Free Delivery</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-50 shadow-sm"
              title="Delete all selected products"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-600 dark:text-neutral-400">
            <thead className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="py-3 px-4 w-12 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all products"
                    checked={
                      filtered.length > 0 &&
                      filtered.every((p) => selectedIds.includes(p.id))
                    }
                    onChange={() => handleSelectAll(filtered.map((p) => p.id))}
                    className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white"
                  />
                </th>
                <th className="py-3 px-4">Device & Brand</th>
                <th className="py-3 px-4">Categories</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Price (BDT)</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-xs text-neutral-400">
                    Loading electronics catalog...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-xs text-neutral-400">
                    No products found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const isSelected = selectedIds.includes(product.id);
                  const isPublished = product.status === 'published';
                  const isRowBusy = busyIds.includes(product.id);

                  return (
                    <tr
                      key={product.id}
                      className={`transition-colors ${
                        isRowBusy
                          ? 'opacity-45 pointer-events-none'
                          : isSelected
                          ? 'bg-neutral-100/70 dark:bg-neutral-900/60'
                          : 'hover:bg-neutral-50/50 dark:hover:bg-neutral-900/30'
                      }`}
                    >
                      <td className="py-3 px-4 text-center">
                        <input
                          type="checkbox"
                          aria-label={`Select ${product.name}`}
                          checked={isSelected}
                          onChange={() => handleToggleSelect(product.id)}
                          className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white"
                        />
                      </td>
                      <td className="py-3 px-4 flex items-center gap-3">
                        <img
                          src={product.images[0]?.image_url || '/placeholder.png'}
                          alt=""
                          className="w-10 h-10 object-cover rounded-lg border border-neutral-200 dark:border-neutral-800 shrink-0 bg-neutral-100 dark:bg-neutral-900"
                        />
                        <div>
                          <div className="font-semibold text-foreground line-clamp-1">
                            {product.name}
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            {product.brand?.name || 'Authentic'}
                          </div>
                        </div>
                      </td>

                      {/* Categories Badges */}
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {(product.categories && product.categories.length > 0) ? (
                            product.categories.map((c) => (
                              <span
                                key={c.id}
                                className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-[10px] font-medium border border-neutral-200 dark:border-neutral-700"
                              >
                                {c.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-neutral-400 italic">Uncategorized</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-medium text-[11px]">{product.sku}</td>
                      <td className="py-3 px-4 font-bold text-foreground">
                        <div>
                          {(product.sale_price ?? product.regular_price) <= 0
                            ? 'To be announced'
                            : formatPrice(product.sale_price ?? product.regular_price)}
                          {product.sale_price && product.sale_price > 0 && (
                            <span className="text-[10px] text-neutral-400 line-through ml-1.5 font-normal">
                              {formatPrice(product.regular_price)}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleDeliveryCharge(product)}
                          title={
                            product.free_delivery
                              ? 'Delivery Charge is OFF (Free). Click to turn Delivery Charge ON.'
                              : 'Delivery Charge is ON. Click to make Delivery FREE (৳0).'
                          }
                          className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                            product.free_delivery
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                              : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white'
                          }`}
                        >
                          <Truck className="w-2.5 h-2.5" />
                          <span>{product.free_delivery ? 'Free Delivery' : 'Charge ON'}</span>
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-semibold ${
                            product.stock_quantity < 10 ? 'text-red-500' : 'text-foreground'
                          }`}
                        >
                          {product.stock_quantity} units
                        </span>
                      </td>
                      <td className="py-3 px-4">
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
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleQuickCreateLanding(product)}
                          disabled={busyIds.includes(product.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-[10px] font-extrabold transition-colors disabled:opacity-40"
                          title="1-Click Create Meta/Google Ads Landing Page"
                        >
                          <Link2 className="w-3 h-3" />
                          <span>Ad Page</span>
                        </button>
                        <button
                          onClick={() => handleToggleVisibility(product)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isPublished
                              ? 'text-neutral-400 hover:text-amber-500 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                              : 'text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                          }`}
                          title={isPublished ? 'Hide from store (Set Draft)' : 'Unhide / Publish to store'}
                        >
                          {isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-1.5 text-neutral-400 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
                          title="Edit Product & SEO"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDuplicate(product)}
                          className="p-1.5 text-neutral-400 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal with Enhanced Categories & Professional SEO Suite */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-3xl max-h-[92vh] flex flex-col liquid-glass-elevated border border-neutral-300 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden bg-white dark:bg-neutral-950">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
              <div className="flex items-center gap-3">
                <h2 className="text-base font-bold text-foreground">
                  {editingProduct ? 'Edit Catalog Item & SEO' : 'Add New Gadget to Catalog'}
                </h2>
                <div className="flex items-center bg-neutral-100 dark:bg-neutral-900 rounded-xl p-1 border border-neutral-200 dark:border-neutral-800 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('details')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                      activeModalTab === 'details'
                        ? 'bg-white dark:bg-neutral-800 text-foreground shadow-sm'
                        : 'text-neutral-500 hover:text-foreground'
                    }`}
                  >
                    Catalog Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('seo')}
                    className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                      activeModalTab === 'seo'
                        ? 'bg-white dark:bg-neutral-800 text-foreground shadow-sm'
                        : 'text-neutral-500 hover:text-foreground'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5 text-blue-500" />
                    <span>SEO & Google SERP</span>
                  </button>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-foreground rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveProduct} className="flex flex-col flex-1 overflow-hidden">
              <div className="overflow-y-auto p-6 space-y-6 flex-1">
                {activeModalTab === 'details' ? (
                  <>
                    {/* Basic Title Section */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-neutral-500 block mb-1">
                          Product Title (English) *
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (!slug || slug === generateSlug(name)) {
                              setSlug(generateSlug(e.target.value));
                            }
                          }}
                          placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-neutral-500 block mb-1">
                          Title (Bengali)
                        </label>
                        <input
                          type="text"
                          value={nameBn}
                          onChange={(e) => setNameBn(e.target.value)}
                          placeholder="e.g. সনি ডব্লিউএইচ-১০০০এক্সএম৫ হেডফোন"
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-bengali focus:border-black dark:focus:border-white transition-colors"
                        />
                      </div>
                    </div>

                    {/* Pricing & SKU */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-neutral-500 block mb-1">
                          SKU Code *
                        </label>
                        <input
                          type="text"
                          value={sku}
                          onChange={(e) => setSku(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono focus:border-black dark:focus:border-white transition-colors"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-neutral-500 block mb-1">
                          Regular Price (৳) *
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={regularPrice}
                          onChange={(e) => setRegularPrice(e.target.value)}
                          placeholder="38900 (or 0 for TBA)"
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-neutral-500 block mb-1">
                          Sale Price (৳)
                        </label>
                        <input
                          type="number"
                          value={salePrice}
                          onChange={(e) => setSalePrice(e.target.value)}
                          placeholder="Leave blank if no sale"
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                        />
                      </div>
                    </div>

                    {/* Delivery Charge ON/OFF Switch (Front & Center right below Pricing) */}
                    <div
                      onClick={() => setChargeDelivery((prev) => !prev)}
                      className={`flex items-center justify-between gap-4 p-3.5 sm:p-4 rounded-2xl border cursor-pointer transition-all select-none ${
                        chargeDelivery
                          ? 'border-neutral-300 dark:border-neutral-700 bg-neutral-50/80 dark:bg-neutral-900/50'
                          : 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/35'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                            chargeDelivery
                              ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                              : 'bg-emerald-600 border-emerald-600 text-white'
                          }`}
                        >
                          <Truck className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-foreground">
                              Delivery Charge (ON / OFF)
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                chargeDelivery
                                  ? 'bg-black text-white dark:bg-white dark:text-black'
                                  : 'bg-emerald-600 text-white'
                              }`}
                            >
                              {chargeDelivery ? 'Charge ON' : 'Charge OFF (Free ৳0)'}
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                            {chargeDelivery
                              ? 'Standard delivery fee applies (৳70 Inside Dhaka / ৳130 Outside Dhaka). Switch OFF for Free Delivery.'
                              : 'Delivery charge is OFF! Customers get FREE delivery nationwide at checkout.'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={chargeDelivery}
                        aria-label="Toggle delivery charge ON or OFF"
                        onClick={(e) => {
                          e.stopPropagation();
                          setChargeDelivery((prev) => !prev);
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          chargeDelivery ? 'bg-black dark:bg-white' : 'bg-emerald-500'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-black shadow-sm transition-transform ${
                            chargeDelivery ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Stock & Brand */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-neutral-500 block mb-1">
                          Stock Quantity *
                        </label>
                        <input
                          type="number"
                          value={stock}
                          onChange={(e) => setStock(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-neutral-500 block mb-1">
                          Brand
                        </label>
                        <select
                          value={brandId}
                          onChange={(e) => setBrandId(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                        >
                          <option value="">None / Authentic</option>
                          {brands.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* ENHANCED CATEGORY SELECTOR */}
                    <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-neutral-500" />
                            <span>Select Categories (Multi-Category Support) *</span>
                          </label>
                          <p className="text-[11px] text-neutral-400">
                            Check all categories that apply. The product will show in every selected collection page.
                          </p>
                        </div>
                        {selectedCategoryIds.length > 0 && (
                          <div className="text-[11px] font-semibold text-neutral-500">
                            {selectedCategoryIds.length} categories chosen
                          </div>
                        )}
                      </div>

                      {/* Search Filter inside Category Selector */}
                      <input
                        type="text"
                        value={categorySearch}
                        onChange={(e) => setCategorySearch(e.target.value)}
                        placeholder="Search categories or subcategories (e.g. Gaming Laptop, SSD, Router)..."
                        className="w-full text-xs px-3 py-1.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                      />

                      {/* Multi-category + Subcategory Selector */}
                      <div className="space-y-2 pt-1 max-h-60 overflow-y-auto pr-1">
                        {categories
                          .filter((cat) => {
                            const q = categorySearch.trim().toLowerCase();
                            if (!q) return true;
                            if (
                              cat.name.toLowerCase().includes(q) ||
                              (cat.name_bn && cat.name_bn.includes(q))
                            ) {
                              return true;
                            }
                            return (cat.subcategories || []).some(
                              (s) =>
                                s.name.toLowerCase().includes(q) ||
                                (s.name_bn && s.name_bn.includes(q)) ||
                                (s.subcategories || []).some(
                                  (ss) =>
                                    ss.name.toLowerCase().includes(q) ||
                                    (ss.name_bn && ss.name_bn.includes(q))
                                )
                            );
                          })
                          .map((cat) => {
                            const isChecked = selectedCategoryIds.includes(cat.id);
                            const isPrimary = primaryCategoryId === cat.id;
                            const q = categorySearch.trim().toLowerCase();
                            const subs = (cat.subcategories || []).filter((s) => {
                              if (!q) return true;
                              if (
                                cat.name.toLowerCase().includes(q) ||
                                (cat.name_bn && cat.name_bn.includes(q))
                              ) {
                                return true;
                              }
                              return (
                                s.name.toLowerCase().includes(q) ||
                                (s.name_bn && s.name_bn.includes(q)) ||
                                (s.subcategories || []).some(
                                  (ss) =>
                                    ss.name.toLowerCase().includes(q) ||
                                    (ss.name_bn && ss.name_bn.includes(q))
                                )
                              );
                            });
                            const hasSelectedSub = subs.some(
                              (s) =>
                                selectedCategoryIds.includes(s.id) ||
                                (s.subcategories || []).some((ss) =>
                                  selectedCategoryIds.includes(ss.id)
                                )
                            );
                            const isExpanded =
                              Boolean(q) ||
                              hasSelectedSub ||
                              expandedCatIds.includes(cat.id);

                            return (
                              <div
                                key={cat.id}
                                className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-background/80 overflow-hidden"
                              >
                                <div
                                  className={`flex items-center gap-2 p-2 text-xs transition-all ${
                                    isChecked
                                      ? 'bg-black/5 dark:bg-white/5 font-semibold text-foreground'
                                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-800/60 text-neutral-700 dark:text-neutral-300'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleToggleCategory(cat.id)}
                                    className="flex items-center gap-2 flex-1 min-w-0 text-left"
                                  >
                                    <div
                                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                                        isChecked
                                          ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                                          : 'border-neutral-300 dark:border-neutral-700 bg-background'
                                      }`}
                                    >
                                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                                    </div>
                                    <span className="truncate font-bold">{cat.name}</span>
                                    {isPrimary && (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-bold shrink-0">
                                        Primary
                                      </span>
                                    )}
                                  </button>

                                  {subs.length > 0 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedCatIds((prev) =>
                                          prev.includes(cat.id)
                                            ? prev.filter((id) => id !== cat.id)
                                            : [...prev, cat.id]
                                        )
                                      }
                                      className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-500 hover:text-foreground shrink-0"
                                    >
                                      {isExpanded ? 'Hide' : `+${subs.length} sub`}
                                    </button>
                                  )}
                                </div>

                                {isExpanded && subs.length > 0 && (
                                  <div className="px-2.5 pb-2.5 pt-1.5 border-t border-neutral-100 dark:border-neutral-800/80 space-y-2 bg-neutral-50/50 dark:bg-neutral-900/30">
                                    <div className="flex flex-wrap gap-1.5">
                                      {subs.map((sub) => {
                                        const subChecked = selectedCategoryIds.includes(sub.id);
                                        const subSubs = (sub.subcategories || []).filter((ss) => {
                                          if (!q) return true;
                                          if (
                                            cat.name.toLowerCase().includes(q) ||
                                            sub.name.toLowerCase().includes(q)
                                          ) {
                                            return true;
                                          }
                                          return (
                                            ss.name.toLowerCase().includes(q) ||
                                            (ss.name_bn && ss.name_bn.includes(q))
                                          );
                                        });
                                        const isSubExpanded =
                                          Boolean(q && subSubs.length > 0) ||
                                          subSubs.some((ss) => selectedCategoryIds.includes(ss.id)) ||
                                          expandedCatIds.includes(sub.id);

                                        return (
                                          <div key={sub.id} className={subSubs.length > 0 && isSubExpanded ? 'w-full space-y-1.5' : 'inline-flex items-center gap-1'}>
                                            <div className="inline-flex items-center gap-1">
                                              <button
                                                type="button"
                                                onClick={() => handleToggleCategory(sub.id)}
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                                                  subChecked
                                                    ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white'
                                                    : 'bg-white dark:bg-neutral-950 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 hover:border-black dark:hover:border-white'
                                                }`}
                                              >
                                                {subChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                                <span>{sub.name}</span>
                                              </button>
                                              {subSubs.length > 0 && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    setExpandedCatIds((prev) =>
                                                      prev.includes(sub.id)
                                                        ? prev.filter((id) => id !== sub.id)
                                                        : [...prev, sub.id]
                                                    )
                                                  }
                                                  className="px-1.5 py-0.5 rounded-full text-[9.5px] font-bold bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white"
                                                  title="Show sub-subcategories"
                                                >
                                                  {isSubExpanded ? '−' : `▸${subSubs.length}`}
                                                </button>
                                              )}
                                            </div>

                                            {isSubExpanded && subSubs.length > 0 && (
                                              <div className="pl-3 ml-1 border-l-2 border-neutral-200 dark:border-neutral-700 flex flex-wrap gap-1">
                                                {subSubs.map((ss) => {
                                                  const ssChecked = selectedCategoryIds.includes(ss.id);
                                                  return (
                                                    <button
                                                      key={ss.id}
                                                      type="button"
                                                      onClick={() => handleToggleCategory(ss.id)}
                                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-all ${
                                                        ssChecked
                                                          ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white'
                                                          : 'bg-white dark:bg-neutral-950 text-neutral-500 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white'
                                                      }`}
                                                    >
                                                      {ssChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                                      <span>{ss.name}</span>
                                                    </button>
                                                  );
                                                })}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>

                      {/* Primary Category Selector */}
                      {selectedCategoryIds.length > 1 && (
                        <div className="flex items-center gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800 text-xs">
                          <span className="text-[11px] font-semibold text-neutral-500 shrink-0">
                            Primary Category (for URL & Breadcrumbs):
                          </span>
                          <select
                            value={primaryCategoryId}
                            onChange={(e) => setPrimaryCategoryId(e.target.value)}
                            className="text-xs px-2 py-1 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-medium"
                          >
                            {selectedCategoryIds.map((id) => {
                              const c = findCategoryById(id);
                              return (
                                <option key={id} value={id}>
                                  {c?.name}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      )}
                    </div>

                    {/* Product Images & Video Media Uploader */}
                    <ProductMediaUploader
                      images={imageUrls}
                      onChangeImages={setImageUrls}
                      videoUrl={videoUrl}
                      onChangeVideoUrl={setVideoUrl}
                    />

                    {/* Warranty Information */}
                    <div>
                      <label className="text-xs font-semibold text-neutral-500 block mb-1">
                        Warranty Information
                      </label>
                      <input
                        type="text"
                        value={warranty}
                        onChange={(e) => setWarranty(e.target.value)}
                        placeholder="1 Year Official Brand Warranty"
                        className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                      />
                    </div>

                    {/* Technical Description */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-neutral-500">
                          Full Technical Description (Auto-Formatted on Storefront)
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowDescriptionPreview((prev) => !prev)}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-foreground transition-colors"
                        >
                          {showDescriptionPreview ? 'Edit Text' : 'Live Preview'}
                        </button>
                      </div>

                      {showDescriptionPreview ? (
                        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-900/30 max-h-80 overflow-y-auto">
                          <FormattedProductDescription text={description} />
                        </div>
                      ) : (
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          rows={6}
                          placeholder="Write or paste product overview, features (প্রধান বৈশিষ্ট্যসমূহ:), specifications (প্রোডাক্ট স্পেসিফিকেশন:), and box contents (প্যাকেজে যা থাকছে:). It automatically formats into clean cards & spec tables!"
                          className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none resize-y leading-relaxed font-bengali focus:border-black dark:focus:border-white transition-colors"
                        />
                      )}
                    </div>

                    {/* Featured on Homepage */}
                    <div className="pt-1">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="featured"
                          checked={isFeatured}
                          onChange={(e) => setIsFeatured(e.target.checked)}
                          className="accent-black dark:accent-white w-4 h-4 cursor-pointer"
                        />
                        <label htmlFor="featured" className="text-xs font-semibold text-foreground cursor-pointer">
                          Mark as Featured Product on Homepage
                        </label>
                      </div>
                    </div>
                  </>
                ) : (
                  /* PROFESSIONAL SEO & SERP SUITE TAB */
                  <div className="space-y-6">
                    {/* Top Action Banner */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 dark:text-blue-300">
                          <Globe className="w-4 h-4 text-blue-500" />
                          <span>Professional Search Engine Optimization</span>
                        </div>
                        <p className="text-[11px] text-blue-700/80 dark:text-blue-400 mt-0.5">
                          Boost Google rankings, meta click-through rates (CTR), and social previews.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleAutoFillSEO}
                        className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm shrink-0"
                      >
                        <span>Auto-Fill SEO Fields</span>
                      </button>
                    </div>

                    {/* LIVE GOOGLE SERP PREVIEW BOX */}
                    <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                          <Globe className="w-4 h-4 text-emerald-500" />
                          <span>Google Search Result Snippet Preview (SERP)</span>
                        </div>
                        <div className="flex items-center gap-1 bg-white dark:bg-neutral-800 p-0.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setSerpDevice('desktop')}
                            className={`px-2 py-0.5 rounded flex items-center gap-1 font-medium transition-colors ${
                              serpDevice === 'desktop'
                                ? 'bg-black text-white dark:bg-white dark:text-black font-semibold'
                                : 'text-neutral-500 hover:text-foreground'
                            }`}
                          >
                            <Monitor className="w-3 h-3" />
                            <span>Desktop</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSerpDevice('mobile')}
                            className={`px-2 py-0.5 rounded flex items-center gap-1 font-medium transition-colors ${
                              serpDevice === 'mobile'
                                ? 'bg-black text-white dark:bg-white dark:text-black font-semibold'
                                : 'text-neutral-500 hover:text-foreground'
                            }`}
                          >
                            <Smartphone className="w-3 h-3" />
                            <span>Mobile</span>
                          </button>
                        </div>
                      </div>

                      {/* Google Result Card */}
                      <div className={`p-4 rounded-xl border bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 shadow-sm transition-all ${serpDevice === 'mobile' ? 'max-w-sm mx-auto' : 'w-full'}`}>
                        {/* URL Line */}
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-foreground shrink-0 border border-neutral-200 dark:border-neutral-700">
                            NS
                          </div>
                          <div className="truncate text-[11px] leading-tight">
                            <div className="font-semibold text-neutral-800 dark:text-neutral-200 truncate">NS TechSphere</div>
                            <div className="text-neutral-400 truncate">https://nstechsphere.store › products › {slug || 'product-url-slug'}</div>
                          </div>
                        </div>

                        {/* Title Line */}
                        <h3 className="text-sm sm:text-base font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer leading-snug line-clamp-2">
                          {seoTitle || (name ? `${name} - Price in Bangladesh | NS TechSphere` : 'Product Title - Price in Bangladesh | NS TechSphere')}
                        </h3>

                        {/* Rich Snippet Details */}
                        <div className="flex items-center gap-2 text-[11px] text-neutral-500 mt-1 font-sans">
                          <span className="text-amber-500 font-bold">★★★★★</span>
                          <span>Rating: 4.9 · ৳{salePrice || regularPrice || '0'} · In stock</span>
                        </div>

                        {/* Meta Description Line */}
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed line-clamp-2">
                          {seoDescription || (description ? description.slice(0, 155) : 'Add a compelling meta description to rank higher on Google search results and attract tech buyers.')}
                        </p>
                      </div>
                    </div>

                    {/* SEO Fields Grid */}
                    <div className="space-y-4">
                      {/* URL Slug */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-semibold text-neutral-500 flex items-center gap-1">
                            <span>URL Permalink / Slug *</span>
                            <span className="text-[10px] text-neutral-400">(/products/[slug])</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setSlug(generateSlug(name))}
                            className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium"
                          >
                            Regenerate from title
                          </button>
                        </div>
                        <div className="flex items-center rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background overflow-hidden text-xs">
                          <span className="px-3 py-2 bg-neutral-100 dark:bg-neutral-900 text-neutral-400 border-r border-neutral-200 dark:border-neutral-800 font-mono text-[11px] shrink-0">
                            /products/
                          </span>
                          <input
                            type="text"
                            value={slug}
                            onChange={(e) => setSlug(generateSlug(e.target.value))}
                            placeholder="sony-wh-1000xm5-headphones"
                            className="w-full px-3 py-2 bg-transparent text-foreground outline-none font-mono text-xs"
                          />
                        </div>
                      </div>

                      {/* SEO Meta Title */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-semibold text-neutral-500">
                            SEO Meta Title (Title Tag)
                          </label>
                          <div className="flex items-center gap-1 text-[11px]">
                            <span
                              className={`font-mono font-bold ${
                                seoTitle.length >= 40 && seoTitle.length <= 60
                                  ? 'text-emerald-500'
                                  : seoTitle.length > 60
                                  ? 'text-red-500'
                                  : 'text-amber-500'
                              }`}
                            >
                              {seoTitle.length} / 60
                            </span>
                            <span className="text-neutral-400">(Optimal: 40-60 chars)</span>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={seoTitle}
                          onChange={(e) => setSeoTitle(e.target.value)}
                          placeholder="e.g. Sony WH-1000XM5 Wireless Headphones | NS TechSphere"
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                        />
                      </div>

                      {/* SEO Meta Description */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-semibold text-neutral-500">
                            SEO Meta Description (Search Snippet)
                          </label>
                          <div className="flex items-center gap-1 text-[11px]">
                            <span
                              className={`font-mono font-bold ${
                                seoDescription.length >= 120 && seoDescription.length <= 160
                                  ? 'text-emerald-500'
                                  : seoDescription.length > 160
                                  ? 'text-red-500'
                                  : 'text-amber-500'
                              }`}
                            >
                              {seoDescription.length} / 160
                            </span>
                            <span className="text-neutral-400">(Optimal: 120-160 chars)</span>
                          </div>
                        </div>
                        <textarea
                          value={seoDescription}
                          onChange={(e) => setSeoDescription(e.target.value)}
                          rows={3}
                          placeholder="Compelling description summarizing key features, price, warranty and why to buy..."
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none resize-none focus:border-black dark:focus:border-white transition-colors"
                        />
                      </div>

                      {/* Focus Keywords / Tags */}
                      <div>
                        <label className="text-xs font-semibold text-neutral-500 block mb-1">
                          Focus Keywords & Meta Tags (Comma-Separated)
                        </label>
                        <input
                          type="text"
                          value={tagsInput}
                          onChange={(e) => handleTagsInputChange(e.target.value)}
                          placeholder="e.g. sony, noise cancelling, wireless headphones, price in bd"
                          className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                        />

                        {/* Active Tag Chips */}
                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {tags.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-foreground text-[11px] font-medium border border-neutral-200 dark:border-neutral-700"
                              >
                                <Tag className="w-3 h-3 text-neutral-400" />
                                <span>{tag}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveTag(tag)}
                                  className="text-neutral-400 hover:text-red-500 ml-0.5"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Quick Tag Recommendations */}
                        <div className="flex items-center gap-1.5 flex-wrap mt-2 text-[10px] text-neutral-400">
                          <span>Quick add:</span>
                          {['bangladesh', 'cash on delivery', 'official warranty', 'best price'].map((rec) => (
                            <button
                              key={rec}
                              type="button"
                              onClick={() => handleAddKeywordTag(rec)}
                              className="px-2 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors"
                            >
                              + {rec}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 shrink-0">
                <div className="text-[11px] text-neutral-400">
                  {activeModalTab === 'details' ? (
                    <button
                      type="button"
                      onClick={() => setActiveModalTab('seo')}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1"
                    >
                      <span>Next: Configure SEO & SERP</span>
                      <span>→</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveModalTab('details')}
                      className="text-neutral-500 hover:underline font-medium"
                    >
                      ← Back to Catalog Details
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-6 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-smooth shadow-sm disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save Product'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
