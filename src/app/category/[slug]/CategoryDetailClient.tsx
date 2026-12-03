'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Category, Product } from '@/types';
import { ProductCard } from '@/components/storefront/ProductCard';
import { useApp } from '@/lib/context/app-context';

export function CategoryDetailClient({
  category,
  parentCategory,
  products,
}: {
  category: Category;
  parentCategory?: Category | null;
  products: Product[];
}) {
  const { language } = useApp();
  const isBn = language === 'bn';
  const title = isBn && category.name_bn ? category.name_bn : category.name;
  const parentTitle = parentCategory
    ? isBn && parentCategory.name_bn
      ? parentCategory.name_bn
      : parentCategory.name
    : '';

  const displaySubcategories = (
    parentCategory ? parentCategory.subcategories || [] : category.subcategories || []
  ).filter((s) => s.is_active !== false);

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-2 pb-8 space-y-5 sm:space-y-7">
      {/* Breadcrumb */}
      <nav className="flex items-center flex-wrap gap-1.5 text-xs text-neutral-400">
        <Link href="/" className="hover:text-[#B91C1C] transition-colors">
          {isBn ? 'হোম' : 'Home'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/category" className="hover:text-[#B91C1C] transition-colors">
          {isBn ? 'ক্যাটাগরি' : 'Categories'}
        </Link>
        {parentCategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href={`/category/${parentCategory.slug}`}
              className="hover:text-[#B91C1C] transition-colors"
            >
              {parentTitle}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{title}</span>
      </nav>

      {/* Category Header + Interactive Subcategories Strip */}
      <div className="rounded-2xl sm:rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900/60 p-5 sm:p-8 space-y-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-black text-foreground">{title}</h1>
          {!isBn && category.name_bn && (
            <p className="text-xs sm:text-sm font-bengali text-neutral-500 mt-0.5">
              {category.name_bn}
            </p>
          )}
          {isBn && category.name_bn && (
            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">{category.name}</p>
          )}
          {category.description && (
            <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl mt-2 leading-relaxed">
              {category.description}
            </p>
          )}
        </div>

        {/* Subcategories Pill Strip */}
        {displaySubcategories.length > 0 && (
          <div className="pt-3 border-t border-neutral-200/80 dark:border-neutral-800 flex flex-wrap items-center gap-2">
            {parentCategory && (
              <Link
                href={`/category/${parentCategory.slug}`}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-black dark:text-white hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-all"
              >
                {isBn ? `সকল ${parentTitle}` : `All ${parentTitle}`}
              </Link>
            )}
            {displaySubcategories.map((sub) => {
              const isCurrent = sub.slug === category.slug;
              return (
                <Link
                  key={sub.id}
                  href={`/category/${sub.slug}`}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                    isCurrent
                      ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-xs'
                      : 'bg-white dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 border-neutral-200 dark:border-neutral-800 hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white'
                  }`}
                >
                  {isBn && sub.name_bn ? sub.name_bn : sub.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Products Grid */}
      <div>
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <span className="text-xs font-semibold text-neutral-400">
            {isBn ? `${products.length}টি পণ্য রয়েছে` : `${products.length} Products Available`}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="py-20 text-center text-sm text-neutral-400">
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
