'use client';

import React from 'react';
import { Tag } from 'lucide-react';
import { Product } from '@/types';
import { ProductCard } from '@/components/storefront/ProductCard';
import { useApp } from '@/lib/context/app-context';

export function DealsClient({ products }: { products: Product[] }) {
  const { language } = useApp();
  const isBn = language === 'bn';

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-6 sm:py-8 space-y-6 sm:space-y-8">
      <div className="rounded-[24px] sm:rounded-[32px] bg-gradient-to-r from-[#002620] via-[#0e6b70] to-[#e55a40] text-white p-6 sm:p-11 relative overflow-hidden shadow-[0_12px_32px_rgba(0,38,32,0.16)]">
        <div className="relative z-10 max-w-xl space-y-2.5 sm:space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/25 bg-white/15 text-[10px] font-bold uppercase tracking-wider text-teal-50">
            <Tag className="w-3.5 h-3.5 text-[#ffb499]" />
            <span>{isBn ? 'সীমিত সময়ের অফার' : 'Limited Savings'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            {isBn ? 'এক্সক্লুসিভ ডিলস ও ডিসকাউন্ট' : 'Exclusive Deals & Discounts'}
          </h1>
          <p className="text-xs sm:text-sm text-teal-50/90">
            {isBn
              ? 'সার্টিফায়েড অরিজিনাল ইলেকট্রনিক্স, হেডফোন, স্মার্ট ডিভাইস ও অ্যাক্সেসরিজের ওপর বিশেষ মূল্যছাড় উপভোগ করুন।'
              : 'Take advantage of special BDT discounts on certified authentic electronics, headphones, smart devices, and accessories.'}
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <span className="text-xs font-semibold text-neutral-400">
            {isBn ? `${products.length}টি অফার চলছে` : `${products.length} Deals Active`}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="py-20 text-center text-sm text-neutral-400">
            {isBn ? 'এই মুহূর্তে কোনো ডিসকাউন্ট অফার নেই।' : 'No discounted deals available right now.'}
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
