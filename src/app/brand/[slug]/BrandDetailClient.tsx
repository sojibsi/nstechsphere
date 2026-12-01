'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Brand, Product } from '@/types';
import { ProductCard } from '@/components/storefront/ProductCard';
import { useApp } from '@/lib/context/app-context';

export function BrandDetailClient({ brand, products }: { brand: Brand; products: Product[] }) {
  const { language } = useApp();
  const isBn = language === 'bn';

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-neutral-400">
        <Link href="/" className="hover:text-foreground">
          {isBn ? 'হোম' : 'Home'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/products" className="hover:text-foreground">
          {isBn ? 'ব্র্যান্ডসমূহ' : 'Brands'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{brand.name}</span>
      </nav>

      {/* Brand Header */}
      <div className="rounded-2xl sm:rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900/60 p-5 sm:p-10">
        <h1 className="text-xl sm:text-3xl font-black text-foreground uppercase tracking-wider">
          {brand.name}
        </h1>
        {brand.description && (
          <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl mt-2 leading-relaxed">
            {brand.description}
          </p>
        )}
      </div>

      {/* Products Grid */}
      <div>
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <span className="text-xs font-semibold text-neutral-400">
            {isBn
              ? `${products.length}টি অফিশিয়াল পণ্য`
              : `${products.length} Official Products`}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="py-20 text-center text-sm text-neutral-400">
            {isBn
              ? 'এই ব্র্যান্ডের কোনো পণ্য বর্তমানে স্টকে নেই।'
              : 'No products available for this brand currently.'}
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
