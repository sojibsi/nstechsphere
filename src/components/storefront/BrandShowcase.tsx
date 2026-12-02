'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Brand } from '@/types';
import { useApp } from '@/lib/context/app-context';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface BrandShowcaseProps {
  brands: Brand[];
}

export function BrandShowcase({ brands }: BrandShowcaseProps) {
  const { language } = useApp();
  const isBn = language === 'bn';

  const trackRef = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const measureScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const pages = maxScroll <= 8 ? 1 : Math.max(2, Math.ceil(el.scrollWidth / Math.max(1, el.clientWidth)));
    setPageCount(pages);
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft < maxScroll - 8);
    if (maxScroll <= 8) {
      setActivePage(0);
    } else {
      setActivePage(Math.min(pages - 1, Math.round((el.scrollLeft / maxScroll) * (pages - 1))));
    }
  }, []);

  useEffect(() => {
    measureScroll();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', measureScroll, { passive: true });
    window.addEventListener('resize', measureScroll);
    return () => {
      el.removeEventListener('scroll', measureScroll);
      window.removeEventListener('resize', measureScroll);
    };
  }, [measureScroll, brands.length]);

  const scrollToPage = (pageIdx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const pages = maxScroll <= 8 ? 1 : Math.max(2, Math.ceil(el.scrollWidth / Math.max(1, el.clientWidth)));
    const clamped = Math.max(0, Math.min(pages - 1, pageIdx));
    el.scrollTo({ left: pages <= 1 ? 0 : (clamped / (pages - 1)) * maxScroll, behavior: 'smooth' });
  };

  const handleStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(220, el.clientWidth * 0.75);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (!brands || brands.length === 0) return null;

  return (
    <section className="w-full py-2 sm:py-3">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-4">
        {/* Header Row: Tekzo Gradient Title + Gradient-Bordered See All Pill */}
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg sm:text-2xl md:text-[26px] font-black tracking-tight tekzo-gradient-text">
            {isBn ? 'জনপ্রিয় ব্র্যান্ড সমূহ' : 'Shop By Popular Brands'}
          </h2>

          <Link
            href="/products"
            className="inline-flex p-[1.5px] rounded-full bg-gradient-to-r from-[#0e7a80] to-[#e55a40] shadow-xs hover:shadow-md transition-all group shrink-0"
          >
            <span className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white dark:bg-[#0d1414] text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white">
              <span>{isBn ? 'সব দেখুন' : 'See All'}</span>
              <span className="w-5 h-5 rounded-full bg-[#002620] text-white dark:bg-white dark:text-black flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
                <ChevronRight className="w-3.5 h-3.5 stroke-[2.75]" />
              </span>
            </span>
          </Link>
        </div>

        {/* Horizontal Brand Cards Track */}
        <div className="relative group/brands">
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous brands"
              className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 shadow-lg items-center justify-center text-slate-700 dark:text-neutral-200 hover:bg-[#B91C1C] hover:text-white hover:border-[#B91C1C] transition-all opacity-0 group-hover/brands:opacity-100"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next brands"
              className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 shadow-lg items-center justify-center text-slate-700 dark:text-neutral-200 hover:bg-[#B91C1C] hover:text-white hover:border-[#B91C1C] transition-all opacity-0 group-hover/brands:opacity-100"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}

          <div
            ref={trackRef}
            className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-1"
          >
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brand/${brand.slug}`}
                className="group snap-start shrink-0 w-[40%] min-w-[132px] sm:w-[24%] md:w-[19%] lg:w-[15.5%] xl:w-[13.5%] h-[88px] sm:h-[104px] rounded-[20px] sm:rounded-[22px] bg-white dark:bg-[#111a1a] border border-slate-200/80 dark:border-neutral-800 shadow-[0_3px_14px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_26px_rgba(185,28,28,0.16)] hover:border-[#B91C1C]/50 hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center px-3 text-center"
              >
                {brand.logo_url ? (
                  <img
                    src={brand.logo_url}
                    alt={brand.name}
                    className="max-h-9 sm:max-h-11 max-w-[80%] object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <>
                    <span className="font-black text-sm sm:text-base md:text-[17px] tracking-wider text-slate-800 dark:text-white group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] transition-colors uppercase">
                      {brand.name}
                    </span>
                    <span className="mt-1 text-[9.5px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-[#B91C1C] transition-colors">
                      {isBn ? 'অফিশিয়াল' : 'Official'}
                    </span>
                  </>
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* Teal Pill Pagination Dots */}
        {pageCount > 1 && (
          <div className="flex items-center justify-center gap-1.5 pt-0.5">
            {Array.from({ length: pageCount }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToPage(idx)}
                aria-label={`Go to brands page ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activePage
                    ? 'w-6 bg-[#0e7a80]'
                    : 'w-1.5 bg-slate-300 dark:bg-neutral-700 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
