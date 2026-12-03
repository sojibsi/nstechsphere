'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Category, Product } from '@/types';
import { ProductCard } from '@/components/storefront/ProductCard';
import { useApp } from '@/lib/context/app-context';

export function CategoryDetailClient({
  category,
  ancestors = [],
  products,
}: {
  category: Category;
  ancestors?: Category[];
  products: Product[];
}) {
  const { language } = useApp();
  const isBn = language === 'bn';
  const title = isBn && category.name_bn ? category.name_bn : category.name;

  const immediateParent = ancestors.length > 0 ? ancestors[ancestors.length - 1] : null;
  const parentTitle = immediateParent
    ? isBn && immediateParent.name_bn
      ? immediateParent.name_bn
      : immediateParent.name
    : '';

  const ownChildren = (category.subcategories || []).filter((s) => s.is_active !== false);
  const parentChildren = (immediateParent?.subcategories || []).filter(
    (s) => s.is_active !== false
  );

  // If current category has its own children (Level 1 -> Level 2 OR Level 2 -> Level 3), show them;
  // otherwise show sibling pills from immediate parent!
  const showingOwnChildren = ownChildren.length > 0;
  const displayPills = showingOwnChildren ? ownChildren : parentChildren;

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-1 pb-8 space-y-5">
      {/* Compact Centered Category Header Directly Below Search Bar */}
      <div className="text-center flex flex-col items-center space-y-1.5 pb-4 border-b border-neutral-200/80 dark:border-neutral-800">
        {/* Centered Breadcrumb (Supports Level 1 -> Level 2 -> Level 3) */}
        <nav className="flex items-center justify-center flex-wrap gap-1 text-[11px] text-neutral-400">
          <Link href="/" className="hover:text-[#B91C1C] transition-colors">
            {isBn ? 'হোম' : 'Home'}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/category" className="hover:text-[#B91C1C] transition-colors">
            {isBn ? 'ক্যাটাগরি' : 'Categories'}
          </Link>
          {ancestors.map((anc) => (
            <React.Fragment key={anc.id}>
              <ChevronRight className="w-3 h-3" />
              <Link
                href={`/category/${anc.slug}`}
                className="hover:text-[#B91C1C] transition-colors"
              >
                {isBn && anc.name_bn ? anc.name_bn : anc.name}
              </Link>
            </React.Fragment>
          ))}
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-semibold">{title}</span>
        </nav>

        <h1 className="text-xl sm:text-2xl md:text-[30px] font-black text-foreground tracking-tight leading-tight">
          {title}
        </h1>
        {category.description && (
          <p className="text-xs sm:text-[13px] text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
            {category.description}
          </p>
        )}

        {/* Centered Subcategories / Sub-Subcategories Pill Strip */}
        {displayPills.length > 0 && (
          <div className="pt-2.5 flex flex-wrap items-center justify-center gap-1.5 max-w-5xl">
            {!showingOwnChildren && immediateParent && (
              <Link
                href={`/category/${immediateParent.slug}`}
                className="px-3 py-1 rounded-full text-[11.5px] font-bold border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-black dark:text-white hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-all"
              >
                {isBn ? `সকল ${parentTitle}` : `All ${parentTitle}`}
              </Link>
            )}
            {displayPills.map((sub) => {
              const isCurrent = sub.slug === category.slug;
              const hasGrandChildren =
                (sub.subcategories || []).filter((ss) => ss.is_active !== false).length > 0;

              return (
                <Link
                  key={sub.id}
                  href={`/category/${sub.slug}`}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-bold border transition-all ${
                    isCurrent
                      ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-xs'
                      : 'bg-white dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 border-neutral-200 dark:border-neutral-800 hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white'
                  }`}
                >
                  <span>{isBn && sub.name_bn ? sub.name_bn : sub.name}</span>
                  {hasGrandChildren && (
                    <span className="text-[10px] text-[#B91C1C] dark:text-[#F87171]">▸</span>
                  )}
                </Link>
              );
            })}
          </div>
        )}

        <span className="text-[11px] font-semibold text-neutral-400 pt-1">
          {isBn ? `${products.length}টি পণ্য রয়েছে` : `${products.length} Products Available`}
        </span>
      </div>

      {/* Products Grid Lifted Directly Below Header */}
      <div>
        {products.length === 0 ? (
          <div className="py-16 text-center text-sm text-neutral-400">
            {isBn
              ? 'এই ক্যাটাগরিতে এখনো কোনো পণ্য যোগ করা হয়নি।'
              : 'No products found in this category yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-4 md:gap-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
