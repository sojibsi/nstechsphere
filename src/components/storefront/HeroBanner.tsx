'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/app-context';
import { ArrowRight, Truck, Zap, ChevronLeft, ChevronRight, Award } from 'lucide-react';

interface HeroSlide {
  id: string;
  titleEn: string;
  titleHighlightEn: string;
  titleBn: string;
  titleHighlightBn: string;
  descEn: string;
  descBn: string;
  ctaPrimaryEn: string;
  ctaPrimaryBn: string;
  ctaPrimaryHref: string;
  ctaSecondaryEn: string;
  ctaSecondaryBn: string;
  ctaSecondaryHref: string;
  bgGradient: string;
  image: string;
  metricLabelEn: string;
  metricLabelBn: string;
  metricValueEn: string;
  metricValueBn: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'flagship-tech',
    titleEn: 'Explore the World of',
    titleHighlightEn: 'Smart Technology',
    titleBn: 'আবিষ্কার করুন আধুনিক',
    titleHighlightBn: 'স্মার্ট প্রযুক্তির বিশ্ব',
    descEn:
      'Shop 100% genuine electronics, smart home appliances, and premium gadgets with official warranty and express Cash on Delivery across 64 districts.',
    descBn:
      '১০০% অরিজিনাল ইলেকট্রনিক্স, স্মার্ট হোম অ্যাপ্লায়েন্স এবং প্রিমিয়াম গ্যাজেট — অফিশিয়াল ওয়ারেন্টি ও সারাদেশে ক্যাশ অন ডেলিভারিসহ।',
    ctaPrimaryEn: 'Shop All Gadgets',
    ctaPrimaryBn: 'শপ করুন এখনই',
    ctaPrimaryHref: '/products',
    ctaSecondaryEn: 'Today’s Offers',
    ctaSecondaryBn: 'আজকের সেরা অফার',
    ctaSecondaryHref: '/deals',
    bgGradient: 'from-black via-neutral-950 to-neutral-900',
    image:
      'https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=1200&auto=format&fit=crop',
    metricLabelEn: 'Nationwide Delivery',
    metricLabelBn: 'সারাদেশে ডেলিভারি',
    metricValueEn: '24–48h Express',
    metricValueBn: '২৪–৪৮ ঘণ্টায়',
  },
  {
    id: 'mega-deals',
    titleEn: 'Upgrade Daily Life with',
    titleHighlightEn: 'Best Tech Deals',
    titleBn: 'সেরা দামে আধুনিক',
    titleHighlightBn: 'লাইফস্টাইল ও হোম গ্যাজেট',
    descEn:
      'Save big on trending kitchen appliances, wireless audio, smartwatches, and fast charging gear curated for everyday reliability.',
    descBn:
      'কিচেন অ্যাপ্লায়েন্স, ওয়্যারলেস অডিও, স্মার্টওয়াচ এবং ফাস্ট চার্জিং এক্সেসরিজে দারুণ ছাড় — সাথে থাকছে ৭ দিনের সহজ রিপ্লেসমেন্ট।',
    ctaPrimaryEn: 'Grab Hot Deals',
    ctaPrimaryBn: 'অফারগুলো দেখুন',
    ctaPrimaryHref: '/deals',
    ctaSecondaryEn: 'New Arrivals',
    ctaSecondaryBn: 'নতুন গ্যাজেট',
    ctaSecondaryHref: '/new-arrivals',
    bgGradient: 'from-neutral-950 via-black to-neutral-900',
    image:
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=1200&auto=format&fit=crop',
    metricLabelEn: 'Official Warranty',
    metricLabelBn: 'অফিশিয়াল ওয়ারেন্টি',
    metricValueEn: '100% Authentic',
    metricValueBn: '১০০% অরিজিনাল',
  },
  {
    id: 'express-cod',
    titleEn: 'Pay Only When You',
    titleHighlightEn: 'Receive Your Order',
    titleBn: 'পণ্য হাতে পেয়ে',
    titleHighlightBn: 'মূল্য পরিশোধ করুন',
    descEn:
      'Order effortlessly with Cash on Delivery, bKash, or Nagad. Check your product with confidence and enjoy dedicated 24/7 WhatsApp support.',
    descBn:
      'ক্যাশ অন ডেলিভারি, বিকাশ বা নগদের মাধ্যমে সহজ অর্ডার। প্রতিটি অর্ডারে থাকছে রিয়েল-টাইম ট্র্যাকিং ও ২৪/৭ হোয়াটসঅ্যাপ সাপোর্ট।',
    ctaPrimaryEn: 'Browse Best Sellers',
    ctaPrimaryBn: 'সেরা পণ্য দেখুন',
    ctaPrimaryHref: '/best-sellers',
    ctaSecondaryEn: 'Track Your Order',
    ctaSecondaryBn: 'অর্ডার ট্র্যাক করুন',
    ctaSecondaryHref: '/track-order',
    bgGradient: 'from-black via-neutral-900 to-neutral-950',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop',
    metricLabelEn: 'Customer Rating',
    metricLabelBn: 'ক্রেতাদের আস্থা',
    metricValueEn: '4.9 ★ Verified',
    metricValueBn: '৪.৯ ★ রেটিং',
  },
];

export function HeroBanner() {
  const { language } = useApp();
  const isBn = language === 'bn';
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(goNext, 5500);
    return () => clearInterval(timer);
  }, [isPaused, goNext]);

  const slide = HERO_SLIDES[activeIndex];

  return (
    <section
      className="relative w-full pt-[10px] pb-2"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="w-full px-2.5 sm:px-5 lg:px-7 xl:px-10 2xl:px-14">
        <div
          className={`relative rounded-[26px] lg:rounded-[36px] overflow-hidden bg-gradient-to-br ${slide.bgGradient} text-white shadow-[0_14px_40px_rgba(0,0,0,0.18)] transition-all duration-500`}
        >
          {/* Subtle Monochrome Ambient Glows */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/8 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-white/5 blur-3xl"
            aria-hidden="true"
          />

          {/* Main Slide Grid (Clears Top Center Notched Search Bar Seamlessly) */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8 px-6 sm:px-10 lg:px-12 xl:px-14 pt-14 sm:pt-16 pb-7 sm:pb-10 lg:pb-12 min-h-[380px] sm:min-h-[430px] lg:min-h-[470px]">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              <h1 className="text-2xl sm:text-4xl lg:text-5xl xl:text-[54px] font-black tracking-tight leading-[1.12] text-white">
                {isBn ? slide.titleBn : slide.titleEn}{' '}
                <span className="block mt-1 text-neutral-300">
                  {isBn ? slide.titleHighlightBn : slide.titleHighlightEn}
                </span>
              </h1>

              <p className="text-xs sm:text-sm md:text-base text-neutral-300 max-w-xl leading-relaxed font-medium">
                {isBn ? slide.descBn : slide.descEn}
              </p>

              {/* Solid Black & White CTA Buttons with Luxury Red Hover */}
              <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3.5">
                <Link
                  href={slide.ctaPrimaryHref}
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 rounded-full bg-white text-black hover:bg-[#B91C1C] hover:text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-md active:scale-[0.98] transition-all group"
                >
                  <span>{isBn ? slide.ctaPrimaryBn : slide.ctaPrimaryEn}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href={slide.ctaSecondaryHref}
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white/10 hover:bg-[#B91C1C] hover:border-[#B91C1C] backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-bold tracking-wide transition-all"
                >
                  <span>{isBn ? slide.ctaSecondaryBn : slide.ctaSecondaryEn}</span>
                </Link>
              </div>

              {/* Micro Trust Pills */}
              <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-5 text-[11px] sm:text-xs font-semibold text-neutral-300">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-white" />
                  <span>{isBn ? 'ক্যাশ অন ডেলিভারি' : 'Cash on Delivery'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-white" />
                  <span>{isBn ? '১০০% অরিজিনাল গ্যারান্টি' : '100% Genuine Warranty'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-white" />
                  <span>{isBn ? 'দ্রুত ডেলিভারি' : 'Express Shipping'}</span>
                </span>
              </div>
            </div>

            {/* Right Visual Showcase Frame */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full max-w-[440px] aspect-[16/10] lg:aspect-[4/3] rounded-[22px] lg:rounded-[28px] overflow-hidden border border-white/15 bg-white/5 backdrop-blur-md shadow-2xl">
                <img
                  src={slide.image}
                  alt={isBn ? slide.titleHighlightBn : slide.titleHighlightEn}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                {/* Floating Monochrome Stat Pill */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/95 dark:bg-neutral-950/95 text-black dark:text-white shadow-lg backdrop-blur-md">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      {isBn ? slide.metricLabelBn : slide.metricLabelEn}
                    </div>
                    <div className="text-xs sm:text-sm font-black">
                      {isBn ? slide.metricValueBn : slide.metricValueEn}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-black text-white dark:bg-white dark:text-black text-[10px] font-extrabold">
                    NS TechSphere
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Prev / Next Carousel Arrows (Desktop) */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-[#B91C1C] backdrop-blur-md border border-white/25 text-white items-center justify-center transition-all"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-[#B91C1C] backdrop-blur-md border border-white/25 text-white items-center justify-center transition-all"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Centered Monochrome Pill Pagination Dots */}
        <div className="flex items-center justify-center gap-1.5 pt-3">
          {HERO_SLIDES.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-7 bg-black dark:bg-white'
                    : 'w-2 bg-neutral-300 dark:bg-neutral-700 hover:bg-[#B91C1C]'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
