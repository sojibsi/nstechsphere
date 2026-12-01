'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Product, Category, Brand } from '@/types';
import { HeroBanner } from '@/components/storefront/HeroBanner';
import { CategoryGrid } from '@/components/storefront/CategoryGrid';
import { ProductCard } from '@/components/storefront/ProductCard';
import { BrandShowcase } from '@/components/storefront/BrandShowcase';
import { useApp } from '@/lib/context/app-context';

interface HomeClientProps {
  featured: Product[];
  newArrivals: Product[];
  categories: Category[];
  brands: Brand[];
}

export function HomeClient({ featured, newArrivals, categories, brands }: HomeClientProps) {
  const { language, settings } = useApp();
  const isBn = language === 'bn';
  const insideFee = settings?.shipping?.inside_dhaka_fee ?? 70;
  const outsideFee = settings?.shipping?.outside_dhaka_fee ?? 130;

  return (
    <div className="space-y-4 pb-6">
      {/* 1. Hero Banner */}
      <HeroBanner />

      {/* 2. Shop by Category */}
      <CategoryGrid categories={categories} />

      {/* 3. Featured Flagships */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="flex items-end justify-between mb-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-0.5">
              {isBn ? 'বাছাইকৃত কালেকশন' : 'Curated Selection'}
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
              {isBn ? 'ফিচার্ড টেক গ্যাজেট' : 'Featured Tech Gear'}
            </h2>
          </div>
          <Link
            href="/products?featured=true"
            className="text-xs sm:text-sm font-bold text-neutral-500 hover:text-foreground transition-colors flex items-center gap-1"
          >
            <span>{isBn ? 'সব ফিচার্ড দেখুন' : 'See All Featured'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-4 md:gap-5">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="flex items-end justify-between mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              {isBn ? 'সর্বশেষ সংযোজন' : 'Latest Additions'}
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
              {isBn ? 'নতুন গ্যাজেট' : 'New Arrivals'}
            </h2>
          </div>
          <Link
            href="/products?sort=latest"
            className="text-xs sm:text-sm font-bold text-neutral-500 hover:text-foreground transition-colors flex items-center gap-1"
          >
            <span>{isBn ? 'সব দেখুন' : 'View All'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-4 md:gap-5">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Brand Showcase */}
      <BrandShowcase brands={brands} />

      {/* 6. Promotional BDT Savings Banner */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="rounded-2xl p-5 sm:p-7 border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-lg sm:text-xl md:text-2xl font-black text-foreground">
              {isBn
                ? 'সারাদেশে দ্রুত এক্সপ্রেস হোম ডেলিভারি'
                : 'Nationwide Express Delivery Across Bangladesh'}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl">
              {isBn
                ? `ঢাকার ভেতরে ২৪-৪৮ ঘণ্টায় এক্সপ্রেস ডেলিভারি (৳${insideFee}) এবং সারাদেশে কুরিয়ার ডেলিভারি (৳${outsideFee})। অফিসিয়াল ওয়ারেন্টি ও ক্যাশ অন ডেলিভারি সুবিধা।`
                : `24-48 Hours Express Delivery inside Dhaka (৳${insideFee}) and Nationwide Courier Delivery (৳${outsideFee}). Official warranty with cash on delivery.`}
            </p>
          </div>
          <Link
            href="/products"
            className="px-6 py-3 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs sm:text-sm font-bold uppercase tracking-wider shrink-0 hover:opacity-90 transition-smooth"
          >
            {isBn ? 'এখনই অর্ডার করুন' : 'Order Now'}
          </Link>
        </div>
      </section>
    </div>
  );
}
