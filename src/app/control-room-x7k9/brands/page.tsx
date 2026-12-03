'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Brand } from '@/types';
import {
  Plus,
  Trash2,
  Edit2,
  X,
  Eye,
  EyeOff,
  Search,
  Upload,
  Loader2,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react';

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadProgress, setLogoUploadProgress] = useState(0);
  const [logoUploadError, setLogoUploadError] = useState('');
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const loadBrands = () => {
    fetch(`/api/brands?all=true&_t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setBrands(Array.isArray(data) ? data : []));
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const openAdd = () => {
    setEditingBrand(null);
    setName('');
    setSlug('');
    setDescription('');
    setLogoUrl('');
    setLogoUploadError('');
    setLogoUploadProgress(0);
    setIsModalOpen(true);
  };

  const openEdit = (b: Brand) => {
    setEditingBrand(b);
    setName(b.name);
    setSlug(b.slug);
    setDescription(b.description || '');
    setLogoUrl(b.logo_url || '');
    setLogoUploadError('');
    setLogoUploadProgress(0);
    setIsModalOpen(true);
  };

  const handleUploadLogoFile = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    setLogoUploadError('');
    setIsUploadingLogo(true);
    setLogoUploadProgress(8);

    try {
      const contentType =
        file.type || (file.name.toLowerCase().endsWith('.svg') ? 'image/svg+xml' : 'image/png');
      const prepRes = await fetch('/api/admin/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          contentType,
          fileSize: file.size,
          mediaType: 'image',
          folder: 'brands',
        }),
      });

      const prepData = await prepRes.json();
      if (!prepRes.ok || !prepData.signedUrl) {
        throw new Error(prepData?.error || 'Could not initialize logo upload.');
      }

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', prepData.signedUrl, true);
        xhr.setRequestHeader('Content-Type', contentType);
        xhr.setRequestHeader('x-upsert', 'true');

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setLogoUploadProgress(Math.round((event.loaded / event.total) * 100));
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            setLogoUploadProgress(100);
            resolve();
          } else {
            reject(new Error(`Logo upload failed (${xhr.status})`));
          }
        };

        xhr.onerror = () => reject(new Error('Network error during logo upload.'));
        xhr.send(file);
      });

      setLogoUrl(prepData.publicUrl);
    } catch (err: any) {
      setLogoUploadError(err?.message || 'Logo upload failed. Please try again.');
    } finally {
      setIsUploadingLogo(false);
      setLogoUploadProgress(0);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || isUploadingLogo) return;

    const payload = {
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
      description,
      logo_url: logoUrl.trim(),
    };

    if (editingBrand) {
      await fetch(`/api/brands/${editingBrand.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch('/api/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    setIsModalOpen(false);
    loadBrands();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this brand?')) return;
    await fetch(`/api/brands/${id}`, { method: 'DELETE' });
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    loadBrands();
  };

  const handleToggleActive = async (b: Brand) => {
    const nextActive = !b.is_active;
    await fetch(`/api/brands/${b.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: nextActive }),
    });
    loadBrands();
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

  const handleBulkActive = async (isActive: boolean) => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    try {
      await fetch('/api/brands', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          ids: selectedIds,
          updates: { is_active: isActive },
        }),
      });
      setSelectedIds([]);
      loadBrands();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      !confirm(
        `Are you sure you want to permanently delete ${selectedIds.length} selected brand(s)?`
      )
    ) {
      return;
    }
    setIsBulkProcessing(true);
    try {
      await fetch('/api/brands', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          ids: selectedIds,
        }),
      });
      setSelectedIds([]);
      loadBrands();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const filtered = brands.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.slug.toLowerCase().includes(search.toLowerCase())
  );

  const isAllSelected = filtered.length > 0 && selectedIds.length === filtered.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Brand Management
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Add authorized partners, manufacturer logos, visibility, and brand catalogs.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Brand</span>
        </button>
      </div>

      {/* Search & Master Select Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 max-w-sm w-full">
          <Search className="w-4 h-4 text-neutral-400 ml-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands..."
            className="text-xs bg-transparent text-foreground outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={() => handleSelectAll(filtered.map((b) => b.id))}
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
            <span>Brands Selected</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkActive(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Hide all selected brands"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Hide (Inactive)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkActive(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Unhide and activate all selected brands"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Unhide (Active)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 text-red-300 dark:bg-red-500/10 dark:text-red-600 hover:bg-red-500/30 text-xs font-bold transition-colors disabled:opacity-50"
              title="Permanently delete all selected brands"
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

      {/* Grid of Brands */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((b) => {
          const isSelected = selectedIds.includes(b.id);
          const isActive = b.is_active !== false;

          return (
            <div
              key={b.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 relative ${
                isSelected
                  ? 'border-black dark:border-white bg-neutral-50 dark:bg-neutral-900/80 shadow-md'
                  : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleToggleSelect(b.id)}
                    aria-label={`Select ${b.name}`}
                    className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white shrink-0"
                  />
                  <div className="w-10 h-10 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                    {b.logo_url ? (
                      <img
                        src={b.logo_url}
                        alt={b.name}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-neutral-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="font-extrabold text-sm text-foreground uppercase tracking-wider block truncate">
                      {b.name}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-400">/{b.slug}</span>
                  </div>
                </div>

                {/* Status Badge */}
                <button
                  onClick={() => handleToggleActive(b)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors inline-flex items-center gap-1 ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                      : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-400 border-neutral-300 dark:border-neutral-700'
                  }`}
                  title={isActive ? 'Click to Hide' : 'Click to Unhide'}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-neutral-400'}`} />
                  <span>{isActive ? 'Active' : 'Hidden'}</span>
                </button>
              </div>

              {b.description && (
                <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                  {b.description}
                </p>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-neutral-100 dark:border-neutral-900">
                <button
                  onClick={() => handleToggleActive(b)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isActive
                      ? 'text-neutral-400 hover:text-amber-500 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                      : 'text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                  }`}
                  title={isActive ? 'Hide Brand' : 'Unhide Brand'}
                >
                  {isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => openEdit(b)}
                  className="p-1.5 text-neutral-400 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg transition-colors"
                  title="Edit Brand"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                  title="Delete Brand"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md liquid-glass-elevated border border-neutral-300 dark:border-neutral-800 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-200 dark:border-neutral-800">
              <h2 className="text-sm font-bold">
                {editingBrand ? 'Edit Brand' : 'Add Brand'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Brand Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slug) setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                  }}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Brand Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
                  required
                />
              </div>

              {/* Brand Logo Uploader (File Upload + Live Preview + Optional URL) */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-neutral-500 block">
                  Brand Logo (Upload from File or Paste URL)
                </label>

                {logoUploadError && (
                  <div className="p-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-[11px] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{logoUploadError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLogoUploadError('')}
                      className="p-0.5 hover:opacity-75"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingLogo(true);
                  }}
                  onDragLeave={() => setIsDraggingLogo(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingLogo(false);
                    handleUploadLogoFile(e.dataTransfer.files);
                  }}
                  className={`p-3 rounded-2xl border-2 border-dashed transition-colors flex items-center gap-3 ${
                    isDraggingLogo
                      ? 'border-black dark:border-white bg-neutral-100 dark:bg-neutral-900'
                      : 'border-neutral-300 dark:border-neutral-700 bg-neutral-50/70 dark:bg-neutral-900/40'
                  }`}
                >
                  {/* Live Logo Preview Box */}
                  <div className="relative w-14 h-14 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                    {logoUrl ? (
                      <>
                        <img
                          src={logoUrl}
                          alt="Brand Logo Preview"
                          className="w-full h-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => setLogoUrl('')}
                          title="Remove logo"
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-black text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </>
                    ) : (
                      <ImageIcon className="w-5 h-5 text-neutral-300" />
                    )}
                  </div>

                  {/* Upload Controls */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml,image/avif,.svg,.png,.jpg,.jpeg,.webp,.avif"
                      onChange={(e) => handleUploadLogoFile(e.target.files)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingLogo}
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {isUploadingLogo ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading {logoUploadProgress}%...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>{logoUrl ? 'Change Logo File' : 'Upload Logo from File'}</span>
                        </>
                      )}
                    </button>
                    <p className="text-[10.5px] text-neutral-400">
                      PNG, SVG, JPG or WebP (max 10MB). Drag & drop supported.
                    </p>
                    {isUploadingLogo && (
                      <div className="w-full h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                        <div
                          className="h-full bg-black dark:bg-white transition-all duration-200"
                          style={{ width: `${logoUploadProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Optional Direct Logo URL Input */}
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="Or paste direct image URL (https://...)"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none resize-none"
                />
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
                  disabled={isUploadingLogo}
                  className="px-5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-50"
                >
                  {isUploadingLogo ? 'Uploading...' : editingBrand ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
