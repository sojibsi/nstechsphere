'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { Category } from '@/types';
import { useApp } from '@/lib/context/app-context';

export function CategoriesClient({ categories }: { categories: Category[] }) {
  const { language } = useApp();
  const isBn = language === 'bn';

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-2 pb-6 space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-neutral-400">
        <Link href="/" className="hover:text-[#B91C1C]">
          {isBn ? 'হোম' : 'Home'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{isBn ? 'ক্যাটাগরি' : 'Categories'}</span>
      </nav>

      {/* Hero Banner — Solid Monochrome Black & White */}
      <div className="rounded-[24px] sm:rounded-[32px] bg-gradient-to-r from-black via-neutral-900 to-neutral-800 text-white p-6 sm:p-9 relative overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.14)]">
        <div className="max-w-xl space-y-2.5 relative z-10">
          <div className="inline-flex items-center px-3 py-1 rounded-full border border-white/20 bg-white/10 text-[10px] font-bold uppercase tracking-wider text-neutral-200">
            <span>{isBn ? 'পণ্য ক্যাটালগ' : 'Product Catalog'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            {isBn ? 'সকল ক্যাটাগরি দেখুন' : 'Explore All Categories'}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            {isBn
              ? 'অরিজিনাল গ্যাজেট, মোবাইল অ্যাক্সেসরিজ, অডিও ডিভাইস এবং স্মার্ট হোম প্রযুক্তির সম্পূর্ণ কালেকশন ব্রাউজ করুন।'
              : 'Browse our complete selection of authentic gadgets, mobile accessories, audio, and smart home technology.'}
          </p>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="group rounded-[22px] sm:rounded-[26px] border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#101818] hover:border-[#B91C1C]/60 transition-all duration-300 p-4 sm:p-5 flex flex-col justify-between overflow-hidden shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_30px_rgba(185,28,28,0.16)] hover:-translate-y-0.5"
          >
            <div className="space-y-3">
              <div className="relative aspect-video rounded-xl sm:rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800">
                <img
                  src={cat.image_url || '/placeholder.png'}
                  alt={isBn && cat.name_bn ? cat.name_bn : cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div>
                <h2 className="text-base sm:text-lg font-black text-foreground group-hover:underline">
                  {isBn && cat.name_bn ? cat.name_bn : cat.name}
                </h2>
                {!isBn && cat.name_bn && (
                  <p className="text-xs text-neutral-400 font-medium">{cat.name_bn}</p>
                )}
                {isBn && cat.name_bn && (
                  <p className="text-xs text-neutral-400 font-medium">{cat.name}</p>
                )}
                {cat.description && (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5 line-clamp-2">
                    {cat.description}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-bold text-foreground">
              <span>
                {cat.subcategories?.length
                  ? isBn
                    ? `${cat.subcategories.length}টি কালেকশন`
                    : `${cat.subcategories.length} Collections`
                  : isBn
                  ? 'এক্সপ্লোর করুন'
                  : 'Explore'}
              </span>
              <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                <span>{isBn ? 'পণ্য দেখুন' : 'View Products'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
