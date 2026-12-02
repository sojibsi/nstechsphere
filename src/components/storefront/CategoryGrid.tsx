'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/app-context';
import { Category } from '@/types';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface CategoryGridProps {
  categories: Category[];
}

const FALLBACK_CATEGORY_IMAGE =
  'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?q=80&w=800&auto=format&fit=crop';

export function CategoryGrid({ categories }: CategoryGridProps) {
  const { language } = useApp();
  const isBn = language === 'bn';

  const trackRef = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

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
      const ratio = el.scrollLeft / maxScroll;
      setActivePage(Math.min(pages - 1, Math.round(ratio * (pages - 1))));
    }
  }, []);

  useEffect(() => {
    measureScroll();
    const el = trackRef.current;
    if (!el) return;

    const handleScroll = () => measureScroll();
    el.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', measureScroll);

    return () => {
      el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', measureScroll);
    };
  }, [measureScroll, categories.length]);

  const scrollToPage = useCallback((pageIdx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const pages = maxScroll <= 8 ? 1 : Math.max(2, Math.ceil(el.scrollWidth / Math.max(1, el.clientWidth)));
    const clamped = Math.max(0, Math.min(pages - 1, pageIdx));
    const targetLeft = pages <= 1 ? 0 : (clamped / (pages - 1)) * maxScroll;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, []);

  const handleStep = useCallback(
    (direction: -1 | 1) => {
      const el = trackRef.current;
      if (!el) return;
      const step = Math.max(240, el.clientWidth * 0.78);
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      if (direction === 1 && el.scrollLeft >= maxScroll - 12) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else if (direction === -1 && el.scrollLeft <= 12) {
        el.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: direction * step, behavior: 'smooth' });
      }
    },
    []
  );

  // Gentle auto-slide across pages when user isn't hovering or interacting
  useEffect(() => {
    if (isPaused || pageCount <= 1) return;
    const timer = setInterval(() => {
      scrollToPage((activePage + 1) % pageCount);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, pageCount, activePage, scrollToPage]);

  if (!categories || categories.length === 0) return null;

  return (
    <section
      id="categories"
      className="w-full bg-[#f2f5f7] dark:bg-neutral-950/70 border-y border-slate-200/70 dark:border-neutral-900 py-6 sm:py-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
    >
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-5">
        {/* Header Row: Gradient Title + Signature Gradient-Bordered See All Pill */}
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg sm:text-2xl md:text-[26px] font-black tracking-tight bg-gradient-to-r from-[#0f766e] via-[#475569] to-[#ea580c] bg-clip-text text-transparent">
            {isBn ? 'জনপ্রিয় ক্যাটাগরি সমূহ' : 'Shop By Popular Categories'}
          </h2>

          <Link
            href="/category"
            className="inline-flex p-[1.5px] rounded-full bg-gradient-to-r from-[#0f766e] via-[#2b7a78] to-[#ea580c] shadow-xs hover:shadow-md transition-all group shrink-0"
          >
            <span className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white dark:bg-neutral-950 text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white">
              <span>{isBn ? 'সব দেখুন' : 'See All'}</span>
              <span className="w-5 h-5 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
                <ChevronRight className="w-3.5 h-3.5 stroke-[2.75]" />
              </span>
            </span>
          </Link>
        </div>

        {/* Horizontal Carousel Container */}
        <div className="relative group/slider">
          {/* Desktop Prev Arrow */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous categories"
              className="hidden md:flex absolute -left-3 top-[40%] -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 dark:bg-neutral-900/95 border border-slate-200 dark:border-neutral-700 shadow-lg items-center justify-center text-slate-700 dark:text-neutral-200 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all opacity-0 group-hover/slider:opacity-100"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}

          {/* Desktop Next Arrow */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next categories"
              className="hidden md:flex absolute -right-3 top-[40%] -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 dark:bg-neutral-900/95 border border-slate-200 dark:border-neutral-700 shadow-lg items-center justify-center text-slate-700 dark:text-neutral-200 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all opacity-0 group-hover/slider:opacity-100"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}

          {/* Scrollable Cards Track */}
          <div
            ref={trackRef}
            className="flex items-start gap-3 sm:gap-4 md:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-1"
          >
            {categories.map((cat) => {
              const displayName = isBn ? cat.name_bn || cat.name : cat.name;
              const imgSrc =
                cat.image_url &&
                !cat.image_url.includes('photo-1609592424368-24151fa796ea')
                  ? cat.image_url
                  : FALLBACK_CATEGORY_IMAGE;

              return (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group snap-start shrink-0 w-[34%] min-w-[112px] sm:w-[23%] md:w-[18.4%] lg:w-[15.2%] xl:w-[13.1%] flex flex-col items-center text-center focus:outline-none"
                >
                  {/* Pure White Rounded Square Image Tile */}
                  <div className="w-full aspect-square rounded-[22px] sm:rounded-[24px] bg-white dark:bg-neutral-900 border border-slate-200/75 dark:border-neutral-800 shadow-[0_4px_16px_rgba(15,23,42,0.04)] group-hover:shadow-[0_12px_28px_rgba(15,118,110,0.13)] group-hover:border-[#0d9488]/45 group-hover:-translate-y-1 transition-all duration-300 overflow-hidden p-2.5 sm:p-3.5 flex items-center justify-center">
                    <img
                      src={imgSrc}
                      alt={displayName}
                      className="w-full h-full object-cover rounded-[14px] sm:rounded-[16px] group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== FALLBACK_CATEGORY_IMAGE) {
                          img.src = FALLBACK_CATEGORY_IMAGE;
                        }
                      }}
                    />
                  </div>

                  {/* Clean Label Directly Below Tile */}
                  <h3 className="mt-2.5 px-1 text-[11.5px] sm:text-xs md:text-[13px] font-bold text-slate-700 dark:text-neutral-200 group-hover:text-[#0f766e] dark:group-hover:text-teal-400 transition-colors leading-snug line-clamp-2">
                    {displayName}
                  </h3>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Centered Teal Pill Pagination Dots */}
        {pageCount > 1 && (
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {Array.from({ length: pageCount }).map((_, idx) => {
              const isActive = idx === activePage;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToPage(idx)}
                  aria-label={`Go to categories page ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-6 bg-[#0d9488]'
                      : 'w-1.5 bg-slate-300 dark:bg-neutral-700 hover:bg-slate-400 dark:hover:bg-neutral-500'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
