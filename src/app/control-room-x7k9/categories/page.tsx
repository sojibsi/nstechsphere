'use client';

import React, { useState, useEffect } from 'react';
import { Category } from '@/types';
import {
  Plus,
  Trash2,
  Edit2,
  X,
  Eye,
  EyeOff,
  Search,
  Check,
} from 'lucide-react';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [subcategories, setSubcategories] = useState<Category[]>([]);
  const [newSubName, setNewSubName] = useState('');
  const [newSubNameBn, setNewSubNameBn] = useState('');
  const [activeSubIdForL3, setActiveSubIdForL3] = useState<string | null>(null);
  const [newSubSubName, setNewSubSubName] = useState('');
  const [newSubSubNameBn, setNewSubSubNameBn] = useState('');

  const loadCategories = () => {
    fetch(`/api/categories?all=true&_t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setCategories(Array.isArray(data) ? data : []));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openAdd = () => {
    setEditingCat(null);
    setName('');
    setNameBn('');
    setSlug('');
    setDescription('');
    setImageUrl('https://images.unsplash.com/photo-1526738549149-8e07eca6c147?q=80&w=800&auto=format&fit=crop');
    setSubcategories([]);
    setNewSubName('');
    setNewSubNameBn('');
    setIsModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingCat(cat);
    setName(cat.name);
    setNameBn(cat.name_bn || '');
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setImageUrl(cat.image_url || '');
    setSubcategories(cat.subcategories || []);
    setNewSubName('');
    setNewSubNameBn('');
    setIsModalOpen(true);
  };

  const handleAddSubcategory = () => {
    const trimmed = newSubName.trim();
    if (!trimmed) return;
    const parentSlug = (slug || name.toLowerCase().replace(/\s+/g, '-')).replace(/[^a-z0-9-]+/g, '');
    const subSlugPart = trimmed
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const uniqueSlug = `${parentSlug}-${subSlugPart}`;
    const newSub: Category = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      parent_id: editingCat?.id || null,
      name: trimmed,
      name_bn: newSubNameBn.trim() || trimmed,
      slug: uniqueSlug,
      is_active: true,
      sort_order: subcategories.length + 1,
    };
    setSubcategories((prev) => [...prev, newSub]);
    setNewSubName('');
    setNewSubNameBn('');
  };

  const handleRemoveSubcategory = (subId: string) => {
    setSubcategories((prev) => prev.filter((s) => s.id !== subId));
    if (activeSubIdForL3 === subId) setActiveSubIdForL3(null);
  };

  const handleAddSubSubcategory = (parentSubId: string) => {
    const trimmed = newSubSubName.trim();
    if (!trimmed) return;
    setSubcategories((prev) =>
      prev.map((sub) => {
        if (sub.id !== parentSubId) return sub;
        const part = trimmed
          .toLowerCase()
          .replace(/&/g, 'and')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
        const existing = sub.subcategories || [];
        const newChild: Category = {
          id: `sub3-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          parent_id: sub.id,
          name: trimmed,
          name_bn: newSubSubNameBn.trim() || trimmed,
          slug: `${sub.slug}-${part}`,
          is_active: true,
          sort_order: existing.length + 1,
        };
        return { ...sub, subcategories: [...existing, newChild] };
      })
    );
    setNewSubSubName('');
    setNewSubSubNameBn('');
  };

  const handleRemoveSubSubcategory = (parentSubId: string, childId: string) => {
    setSubcategories((prev) =>
      prev.map((sub) =>
        sub.id !== parentSubId
          ? sub
          : {
              ...sub,
              subcategories: (sub.subcategories || []).filter((c) => c.id !== childId),
            }
      )
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const payload = {
      name,
      name_bn: nameBn || name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
      description,
      image_url: imageUrl,
      subcategories,
    };

    if (editingCat) {
      await fetch(`/api/categories/${editingCat.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    setIsModalOpen(false);
    loadCategories();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this category?')) return;
    await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    loadCategories();
  };

  const handleToggleActive = async (cat: Category) => {
    const nextActive = !cat.is_active;
    await fetch(`/api/categories/${cat.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: nextActive }),
    });
    loadCategories();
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
      await fetch('/api/categories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          ids: selectedIds,
          updates: { is_active: isActive },
        }),
      });
      setSelectedIds([]);
      loadCategories();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      !confirm(
        `Are you sure you want to permanently delete ${selectedIds.length} selected category(ies)?`
      )
    ) {
      return;
    }
    setIsBulkProcessing(true);
    try {
      await fetch('/api/categories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          ids: selectedIds,
        }),
      });
      setSelectedIds([]);
      loadCategories();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.slug.toLowerCase().includes(search.toLowerCase()) ||
      (c.name_bn && c.name_bn.includes(search))
  );

  const isAllSelected = filtered.length > 0 && selectedIds.length === filtered.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Category Architecture
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage product departments, Bengali titles, visibility, and categories.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Category</span>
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
            placeholder="Search categories..."
            className="text-xs bg-transparent text-foreground outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={() => handleSelectAll(filtered.map((c) => c.id))}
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
            <span>Categories Selected</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkActive(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Hide all selected categories"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Hide (Inactive)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkActive(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Unhide and activate all selected categories"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Unhide (Active)</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 text-red-300 dark:bg-red-500/10 dark:text-red-600 hover:bg-red-500/30 text-xs font-bold transition-colors disabled:opacity-50"
              title="Permanently delete all selected categories"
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

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((cat) => {
          const isSelected = selectedIds.includes(cat.id);
          const isActive = cat.is_active !== false;

          return (
            <div
              key={cat.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 relative ${
                isSelected
                  ? 'border-black dark:border-white bg-neutral-50 dark:bg-neutral-900/80 shadow-md'
                  : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleToggleSelect(cat.id)}
                    aria-label={`Select ${cat.name}`}
                    className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white shrink-0"
                  />
                  <img
                    src={cat.image_url || '/placeholder.png'}
                    alt=""
                    className="w-12 h-12 rounded-xl object-cover border border-neutral-200 dark:border-neutral-800 shrink-0"
                  />
                  <div>
                    <h3 className="text-xs font-bold text-foreground">{cat.name}</h3>
                    <p className="text-xs font-bengali text-neutral-400">{cat.name_bn}</p>
                    <span className="font-mono text-[10px] text-neutral-400 block mt-0.5">
                      /{cat.slug}
                    </span>
                  </div>
                </div>

                {/* Status Badge */}
                <button
                  onClick={() => handleToggleActive(cat)}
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

              {cat.description && (
                <p className="text-[11px] text-neutral-500 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
              )}

              {cat.subcategories && cat.subcategories.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Subcategories ({cat.subcategories.length})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {cat.subcategories.slice(0, 6).map((sub) => (
                      <span
                        key={sub.id}
                        className="px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[10px] font-medium text-neutral-700 dark:text-neutral-300"
                      >
                        {sub.name}
                      </span>
                    ))}
                    {cat.subcategories.length > 6 && (
                      <span className="px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-900 text-[10px] font-bold text-neutral-400">
                        +{cat.subcategories.length - 6} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-neutral-100 dark:border-neutral-900">
                <button
                  onClick={() => handleToggleActive(cat)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isActive
                      ? 'text-neutral-400 hover:text-amber-500 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                      : 'text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                  }`}
                  title={isActive ? 'Hide Category' : 'Unhide Category'}
                >
                  {isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => openEdit(cat)}
                  className="p-1.5 text-neutral-400 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg transition-colors"
                  title="Edit Category"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(cat.id)}
                  className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                  title="Delete Category"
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
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto liquid-glass-elevated border border-neutral-300 dark:border-neutral-800 rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-200 dark:border-neutral-800">
              <h2 className="text-sm font-bold">
                {editingCat ? 'Edit Category' : 'Add Category'}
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
                  Category Name (English) *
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
                  Category Name (Bengali)
                </label>
                <input
                  type="text"
                  value={nameBn}
                  onChange={(e) => setNameBn(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-bengali"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                />
              </div>

              {/* Subcategories Manager */}
              <div className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-foreground">
                    Subcategories ({subcategories.length})
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubcategory();
                      }
                    }}
                    placeholder="Subcategory (English)"
                    className="text-xs px-3 py-1.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newSubNameBn}
                      onChange={(e) => setNewSubNameBn(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSubcategory();
                        }
                      }}
                      placeholder="বাংলা নাম (ঐচ্ছিক)"
                      className="flex-1 min-w-0 text-xs px-3 py-1.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-bengali"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubcategory}
                      className="px-3 py-1.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold shrink-0 hover:opacity-90"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {subcategories.length > 0 && (
                  <div className="space-y-2 max-h-56 overflow-y-auto pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {subcategories.map((sub) => {
                        const l3Count = sub.subcategories?.length || 0;
                        const isSelectedL3 = activeSubIdForL3 === sub.id;
                        return (
                          <span
                            key={sub.id}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-colors ${
                              isSelectedL3
                                ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white'
                                : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-foreground'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setActiveSubIdForL3(isSelectedL3 ? null : sub.id)
                              }
                              className="inline-flex items-center gap-1"
                              title="Click to manage sub-subcategories"
                            >
                              <span>{sub.name}</span>
                              <span className="text-[10px] opacity-70">
                                {l3Count > 0 ? `▸${l3Count}` : '+'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveSubcategory(sub.id)}
                              className="opacity-60 hover:text-red-500 transition-colors"
                              title={`Remove ${sub.name}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        );
                      })}
                    </div>

                    {/* Level 3 Sub-Subcategories Editor for Selected Subcategory */}
                    {activeSubIdForL3 && (() => {
                      const targetSub = subcategories.find((s) => s.id === activeSubIdForL3);
                      if (!targetSub) return null;
                      const l3Items = targetSub.subcategories || [];
                      return (
                        <div className="p-3 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span>
                              Sub-Subcategories of &ldquo;{targetSub.name}&rdquo; ({l3Items.length})
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveSubIdForL3(null)}
                              className="text-neutral-400 hover:text-foreground"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              value={newSubSubName}
                              onChange={(e) => setNewSubSubName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddSubSubcategory(targetSub.id);
                                }
                              }}
                              placeholder="Sub-subcategory (English)"
                              className="text-[11px] px-2.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                            />
                            <div className="flex gap-1">
                              <input
                                type="text"
                                value={newSubSubNameBn}
                                onChange={(e) => setNewSubSubNameBn(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddSubSubcategory(targetSub.id);
                                  }
                                }}
                                placeholder="বাংলা (ঐচ্ছিক)"
                                className="flex-1 min-w-0 text-[11px] px-2.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-bengali"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddSubSubcategory(targetSub.id)}
                                className="px-2.5 py-1 rounded-lg bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold shrink-0"
                              >
                                Add
                              </button>
                            </div>
                          </div>

                          {l3Items.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {l3Items.map((child) => (
                                <span
                                  key={child.id}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[10.5px] font-medium"
                                >
                                  <span>{child.name}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveSubSubcategory(targetSub.id, child.id)
                                    }
                                    className="text-neutral-400 hover:text-red-500"
                                  >
                                    <X className="w-2.5 h-2.5" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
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
                  {editingCat ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
