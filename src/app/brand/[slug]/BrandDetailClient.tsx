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
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-1 pb-8 space-y-5">
      {/* Compact Centered Brand Header Directly Below Search Bar */}
      <div className="text-center flex flex-col items-center space-y-1.5 pb-4 border-b border-neutral-200/80 dark:border-neutral-800">
        <nav className="flex items-center justify-center flex-wrap gap-1 text-[11px] text-neutral-400">
          <Link href="/" className="hover:text-[#B91C1C] transition-colors">
            {isBn ? 'হোম' : 'Home'}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/products" className="hover:text-[#B91C1C] transition-colors">
            {isBn ? 'ব্র্যান্ডসমূহ' : 'Brands'}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-semibold">{brand.name}</span>
        </nav>

        <div className="flex items-center justify-center gap-2.5 pt-0.5">
          {brand.logo_url && (
            <img
              src={brand.logo_url}
              alt={brand.name}
              className="h-6 sm:h-7 max-w-[90px] object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          )}
          <h1 className="text-xl sm:text-2xl md:text-[30px] font-black text-foreground uppercase tracking-wider leading-tight">
            {brand.name}
          </h1>
        </div>

        {brand.description && (
          <p className="text-xs sm:text-[13px] text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
            {brand.description}
          </p>
        )}

        <span className="text-[11px] font-semibold text-neutral-400 pt-0.5">
          {isBn
            ? `${products.length}টি অফিশিয়াল পণ্য`
            : `${products.length} Official Products`}
        </span>
      </div>

      {/* Products Grid Lifted Directly Below Header */}
      <div>
        {products.length === 0 ? (
          <div className="py-16 text-center text-sm text-neutral-400">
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
