'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/app-context';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Headphones,
  ShieldCheck,
  Truck,
  CreditCard,
  RotateCcw,
  Award,
  BadgeCheck,
  Tag,
  MessageCircle,
  Zap,
  Clock,
  CheckCircle2,
} from 'lucide-react';

/** Shared Monochrome Black & White Section Header + See All Pill */
export function TekzoSectionHeader({
  title,
  href,
  seeAllLabel,
}: {
  title: string;
  href?: string;
  seeAllLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <h2 className="text-lg sm:text-2xl md:text-[26px] font-black tracking-tight text-black dark:text-white">
        {title}
      </h2>

      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white dark:bg-neutral-950 border border-black/85 dark:border-white/80 text-xs sm:text-[13px] font-bold text-black dark:text-white hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-all group shrink-0 shadow-xs"
        >
          <span>{seeAllLabel}</span>
          <span className="w-5 h-5 rounded-full bg-black text-white dark:bg-white dark:text-black group-hover:bg-white group-hover:text-[#B91C1C] flex items-center justify-center transition-all duration-200 group-hover:translate-x-0.5">
            <ChevronRight className="w-3.5 h-3.5 stroke-[2.75]" />
          </span>
        </Link>
      )}
    </div>
  );
}

/** 3-Card Monochrome Promo Banner Strip right below Popular Categories */
export function PromoBannerTrio() {
  const { language } = useApp();
  const isBn = language === 'bn';

  const cards = [
    {
      href: '/deals',
      tag: isBn ? 'ফ্ল্যাশ অফার' : 'FLASH DEALS',
      title: isBn ? 'আজকের সেরা ডিসকাউন্ট' : 'Today’s Hot Discounts',
      subtitle: isBn ? 'সীমিত সময়ের জন্য বিশেষ ছাড়ে গ্যাজেট' : 'Save up to 35% on trending tech',
      cta: isBn ? 'অফার দেখুন' : 'Shop Deals',
      darkCard: false,
      image:
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600&auto=format&fit=crop',
    },
    {
      href: '/new-arrivals',
      tag: isBn ? 'নতুন কালেকশন' : 'JUST ARRIVED',
      title: isBn ? 'নতুন স্মার্ট গ্যাজেট' : 'Latest Smart Gadgets',
      subtitle: isBn ? 'আধুনিক ফিচারসহ একদম নতুন পণ্য' : 'Fresh drops with official warranty',
      cta: isBn ? 'নতুনগুলো দেখুন' : 'Explore New',
      darkCard: true,
      image:
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop',
    },
    {
      href: '/best-sellers',
      tag: isBn ? 'সর্বাধিক বিক্রিত' : 'TOP RATED',
      title: isBn ? 'ক্রেতাদের সেরা পছন্দ' : 'Customer Favorites',
      subtitle: isBn ? 'হাজারো ক্রেতার আস্থা ও ৪.৯★ রিভিউ' : 'Most-loved gear with 4.9★ ratings',
      cta: isBn ? 'বেস্টসেলার দেখুন' : 'Shop Top Picks',
      darkCard: false,
      image:
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=600&auto=format&fit=crop',
    },
  ];

  return (
    <section className="w-full py-1 sm:py-2">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`group relative overflow-hidden rounded-[22px] lg:rounded-[26px] border p-4 sm:p-5 flex items-center justify-between gap-3 shadow-[0_4px_18px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_30px_rgba(185,28,28,0.16)] hover:border-[#B91C1C]/50 hover:-translate-y-0.5 transition-all duration-300 ${
                card.darkCard
                  ? 'bg-gradient-to-br from-black via-neutral-900 to-neutral-800 text-white border-neutral-800'
                  : 'bg-white dark:bg-neutral-950 text-black dark:text-white border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <div className="space-y-1.5 flex-1 min-w-0 z-10">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase tracking-wider ${
                    card.darkCard
                      ? 'bg-white text-black'
                      : 'bg-black text-white dark:bg-white dark:text-black'
                  }`}
                >
                  {card.tag}
                </span>
                <h3
                  className={`text-sm sm:text-base font-black leading-snug group-hover:text-[#B91C1C] transition-colors ${
                    card.darkCard ? 'text-white group-hover:text-[#F87171]' : 'text-black dark:text-white'
                  }`}
                >
                  {card.title}
                </h3>
                <p
                  className={`text-[11px] sm:text-xs leading-snug line-clamp-2 ${
                    card.darkCard ? 'text-neutral-300' : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {card.subtitle}
                </p>
                <div
                  className={`pt-1 inline-flex items-center gap-1 text-xs font-extrabold group-hover:text-[#B91C1C] transition-colors ${
                    card.darkCard ? 'text-white group-hover:text-[#F87171]' : 'text-black dark:text-white'
                  }`}
                >
                  <span>{card.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>

              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 shadow-sm">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Monochrome Bento Promo Grid (Wide Left Showcase + 2 Stacked Right Cards) */
export function BentoShowcaseGrid() {
  const { language } = useApp();
  const isBn = language === 'bn';

  return (
    <section className="w-full py-2 sm:py-3">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Wide Left Banner (col-span-8) */}
          <Link
            href="/products"
            className="group relative lg:col-span-8 rounded-[24px] lg:rounded-[32px] overflow-hidden bg-gradient-to-r from-black via-neutral-900 to-neutral-800 text-white p-6 sm:p-8 lg:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-[0_10px_30px_rgba(0,0,0,0.16)] min-h-[240px] sm:min-h-[280px]"
          >
            <div className="relative z-10 space-y-3 max-w-md text-center sm:text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-bold text-neutral-200">
                <Zap className="w-3.5 h-3.5 text-white" />
                <span>{isBn ? 'হোম ও লাইফস্টাইল কালেকশন' : 'Smart Home & Lifestyle'}</span>
              </span>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-tight tracking-tight">
                {isBn ? 'দৈনন্দিন জীবন হোক আরও সহজ ও স্মার্ট!' : 'Make Everyday Living Smarter & Easier!'}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                {isBn
                  ? 'কিচেন গ্রাইন্ডার, ব্লেন্ডার, স্মার্ট অ্যাক্সেসরিজ থেকে শুরু করে আধুনিক সব হোম ইলেকট্রনিক্স এখন এক জায়গায়।'
                  : 'From high-power kitchen grinders and smart home essentials to daily tech gear — all verified authentic.'}
              </p>
              <div className="pt-1">
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black group-hover:bg-[#B91C1C] group-hover:text-white text-xs sm:text-sm font-extrabold shadow-md transition-all">
                  <span>{isBn ? 'সব গ্যাজেট দেখুন' : 'Shop Collection'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>

            <div className="relative z-10 w-full sm:w-56 md:w-64 lg:w-72 aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 shadow-2xl shrink-0">
              <img
                src="https://images.unsplash.com/photo-1558089687-f282ffcbc126?q=80&w=900&auto=format&fit=crop"
                alt="Smart Home Electronics"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
            </div>
          </Link>

          {/* Right Stacked Promo Column (col-span-4) */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {/* Top Mini Promo */}
            <Link
              href="/category"
              className="group relative overflow-hidden rounded-[22px] lg:rounded-[28px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-5 flex items-center justify-between gap-3 shadow-xs hover:shadow-[0_12px_28px_rgba(185,28,28,0.15)] hover:border-[#B91C1C]/50 transition-all"
            >
              <div className="space-y-1 min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                  {isBn ? 'অডিও ও স্মার্টওয়াচ' : 'AUDIO & WEARABLES'}
                </span>
                <h4 className="text-base font-black text-black dark:text-white group-hover:text-[#B91C1C] transition-colors leading-snug">
                  {isBn ? 'প্রিমিয়াম সাউন্ড গিয়ার' : 'Crystal Clear Audio Gear'}
                </h4>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-black dark:text-white group-hover:text-[#B91C1C] transition-colors pt-1">
                  <span>{isBn ? 'এক্সপ্লোর করুন' : 'Explore Now'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
              <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 bg-neutral-100 dark:bg-neutral-900">
                <img
                  src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=500&auto=format&fit=crop"
                  alt="Audio Gear"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
            </Link>

            {/* Bottom Mini Promo */}
            <Link
              href="/deals"
              className="group relative overflow-hidden rounded-[22px] lg:rounded-[28px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-5 flex items-center justify-between gap-3 shadow-xs hover:shadow-[0_12px_28px_rgba(185,28,28,0.15)] hover:border-[#B91C1C]/50 transition-all"
            >
              <div className="space-y-1 min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                  {isBn ? 'স্পেশাল সেভিংস' : 'SPECIAL SAVINGS'}
                </span>
                <h4 className="text-base font-black text-black dark:text-white group-hover:text-[#B91C1C] transition-colors leading-snug">
                  {isBn ? 'ফ্রি ডেলিভারি ও ডিসকাউন্ট' : 'Free Delivery & Mega Deals'}
                </h4>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-black dark:text-white group-hover:text-[#B91C1C] transition-colors pt-1">
                  <span>{isBn ? 'অফার দেখুন' : 'View Deals'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
              <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 bg-neutral-100 dark:bg-neutral-900">
                <img
                  src="https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?q=80&w=500&auto=format&fit=crop"
                  alt="Power & Accessories"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Wide Horizontal Monochrome Black Express Delivery Promo Strip */
export function ExpressDeliveryBanner() {
  const { language, settings } = useApp();
  const isBn = language === 'bn';
  const insideFee = settings?.shipping?.inside_dhaka_fee ?? 70;
  const outsideFee = settings?.shipping?.outside_dhaka_fee ?? 130;

  return (
    <section className="w-full py-2 sm:py-3">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="relative overflow-hidden rounded-[24px] lg:rounded-[32px] bg-gradient-to-r from-black via-neutral-900 to-neutral-800 text-white px-6 sm:px-10 py-6 sm:py-8 flex flex-col md:flex-row items-center justify-between gap-5 shadow-[0_12px_32px_rgba(0,0,0,0.16)]">
          <div className="space-y-1.5 text-center md:text-left max-w-2xl">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-bold text-neutral-200">
              <Truck className="w-3.5 h-3.5 text-white" />
              <span>{isBn ? '৬৪ জেলায় এক্সপ্রেস হোম ডেলিভারি' : 'Express Delivery Across 64 Districts'}</span>
            </div>
            <h3 className="text-2xl sm:text-2xl lg:text-3xl font-black tracking-tight">
              <span className="sm:hidden">
                {isBn ? 'সারা বাংলাদেশে ফ্রি হোম ডেলিভারি অফার!' : 'FREE HOME DELIVERY NATIONWIDE!'}
              </span>
              <span className="hidden sm:inline">
                {isBn
                  ? 'দ্রুত হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি সুবিধা'
                  : 'Fast Express Delivery & Cash on Delivery Nationwide'}
              </span>
            </h3>
            <p className="hidden sm:block text-xs sm:text-sm text-neutral-300 leading-relaxed">
              {isBn
                ? `ঢাকার ভেতরে ২৪–৪৮ ঘণ্টায় এক্সপ্রেস ডেলিভারি (৳${insideFee}) এবং ঢাকার বাইরে সারাদেশে (৳${outsideFee})। ১০০% অরিজিনাল পণ্য ও অফিসিয়াল ওয়ারেন্টি নিশ্চয়তা।`
                : `24–48h Express Delivery inside Dhaka (৳${insideFee}) and fast courier nationwide (৳${outsideFee}). 100% genuine products backed by official warranty.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black hover:bg-[#B91C1C] hover:text-white text-xs sm:text-sm font-black shadow-md active:scale-[0.98] transition-all"
            >
              <span>{isBn ? 'এখনই অর্ডার করুন' : 'Order Now'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/track-order"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/12 hover:bg-[#B91C1C] hover:border-[#B91C1C] border border-white/25 text-white text-xs sm:text-sm font-bold transition-all"
            >
              <span>{isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Order'}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 5-Column Monochrome Trust / Feature Strip */
export function TrustFeatureStrip() {
  const { language } = useApp();
  const isBn = language === 'bn';

  const features = [
    {
      icon: Headphones,
      title: isBn ? '২৪/৭ সাপোর্ট' : '24/7 Support',
      desc: isBn ? 'যেকোনো সময় ফোন বা হোয়াটসঅ্যাপে দ্রুত সহায়তা' : 'Dedicated customer help whenever you need it',
    },
    {
      icon: ShieldCheck,
      title: isBn ? '১০০% অরিজিনাল' : '100% Genuine',
      desc: isBn ? 'প্রতিটি পণ্যে অফিসিয়াল কোয়ালিটি ও ওয়ারেন্টি' : 'Authentic gadgets verified before dispatch',
    },
    {
      icon: Truck,
      title: isBn ? 'দ্রুত ডেলিভারি' : 'Fastest Delivery',
      desc: isBn ? 'ঢাকায় ২৪–৪৮ ঘণ্টা ও সারাদেশে নির্ভরযোগ্য কুরিয়ার' : '24–48h in Dhaka & express delivery nationwide',
    },
    {
      icon: CreditCard,
      title: isBn ? 'নিরাপদ পেমেন্ট' : 'Secure Payment',
      desc: isBn ? 'ক্যাশ অন ডেলিভারি, বিকাশ ও নগদ সুবিধা' : 'Cash on Delivery, bKash, Nagad & cards',
    },
    {
      icon: RotateCcw,
      title: isBn ? '৭ দিনের রিপ্লেসমেন্ট' : '7-Day Replacement',
      desc: isBn ? 'সমস্যা হলে ঝামেলামুক্ত সহজ রিপ্লেসমেন্ট সুবিধা' : 'Hassle-free replacement for defective items',
    },
  ];

  return (
    <section className="w-full py-2 sm:py-4">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="rounded-[26px] lg:rounded-[36px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 px-5 sm:px-8 lg:px-10 py-8 sm:py-11 shadow-xs">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-7">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="flex flex-col items-center text-center space-y-2.5 group"
                >
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-black text-white dark:bg-white dark:text-black group-hover:bg-[#B91C1C] group-hover:text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-all duration-300">
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-black dark:text-white tracking-tight">
                    {feat.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-[200px]">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Monochrome "Why Smart Shoppers Choose NS TechSphere?" 12-Col Bento Grid */
export function WhyChooseUsBento() {
  const { language } = useApp();
  const isBn = language === 'bn';

  const leftCards = [
    {
      icon: BadgeCheck,
      title: isBn ? '১০০% অরিজিনাল ও যাচাইকৃত পণ্য' : '100% Authentic & Quality-Checked Gear',
      desc: isBn
        ? 'NS TechSphere-এর প্রতিটি গ্যাজেট ও ইলেকট্রনিক্স ডেলিভারির আগে দক্ষ টিম দ্বারা মান যাচাই করা হয়, যাতে আপনি সবসময় পান আসল ও নির্ভরযোগ্য পণ্য।'
        : 'Every gadget and appliance at NS TechSphere is inspected for quality and authenticity before dispatch so you always receive genuine performance.',
    },
    {
      icon: Award,
      title: isBn ? 'অফিশিয়াল ওয়ারেন্টি ও সহজ রিপ্লেসমেন্ট' : 'Official Warranty & Easy Replacement',
      desc: isBn
        ? 'পণ্য কেনার পরও আমাদের দায়িত্ব শেষ হয় না। যেকোনো কারিগরি ত্রুটিতে পাচ্ছেন দ্রুত ওয়ারেন্টি সাপোর্ট ও ৭ দিনের ঝামেলামুক্ত রিপ্লেসমেন্ট।'
        : 'Shop with total peace of mind. Eligible items include clear warranty coverage and hassle-free 7-day replacement if anything arrives faulty.',
    },
  ];

  const rightCards = [
    {
      icon: Truck,
      title: isBn ? 'সারাদেশে এক্সপ্রেস হোম ডেলিভারি' : 'Express Nationwide Home Delivery',
      desc: isBn
        ? 'ঢাকায় ২৪–৪৮ ঘণ্টা এবং বাংলাদেশের ৬৪ জেলায় নিরাপদ প্যাকেজিংয়ে দ্রুত ডেলিভারি।'
        : '24–48h rapid delivery in Dhaka and reliable doorstep shipping to all 64 districts.',
    },
    {
      icon: Tag,
      title: isBn ? 'সেরা ও সাশ্রয়ী বাজারমূল্য' : 'Transparent & Competitive Pricing',
      desc: isBn
        ? 'কোনো লুকানো চার্জ ছাড়াই সেরা দামে আধুনিক টেক গ্যাজেট এবং নিয়মিত স্পেশাল ডিসকাউন্ট।'
        : 'Honest BDT pricing with regular flash deals, bundle offers, and selected Free Delivery items.',
    },
    {
      icon: Clock,
      title: isBn ? 'ক্যাশ অন ডেলিভারি ও সহজ চেকআউট' : 'Cash on Delivery & Effortless Checkout',
      desc: isBn
        ? 'অ্যাকাউন্ট ছাড়াই মাত্র ৩০ সেকেন্ডে অর্ডার করুন এবং পণ্য হাতে পেয়ে নিশ্চিন্তে টাকা পরিশোধ করুন।'
        : 'Checkout in under 30 seconds without mandatory sign-up — pay via COD, bKash, or Nagad.',
    },
    {
      icon: MessageCircle,
      title: isBn ? 'রিয়েল-টাইম অর্ডার ট্র্যাকিং ও হোয়াটসঅ্যাপ সাপোর্ট' : 'Live Order Tracking & WhatsApp Care',
      desc: isBn
        ? 'যেকোনো প্রশ্ন বা পরামর্শের জন্য আমাদের বন্ধুত্বপূর্ণ সাপোর্ট টিম হোয়াটসঅ্যাপে সর্বদা প্রস্তুত।'
        : 'Track every order online and reach our responsive team directly on WhatsApp anytime.',
    },
  ];

  return (
    <section className="w-full py-4 sm:py-6">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="text-xl sm:text-3xl font-black tracking-tight text-black dark:text-white">
            {isBn
              ? 'স্মার্ট ক্রেতারা কেন NS TechSphere বেছে নেন?'
              : 'Why Smart Shoppers Choose NS TechSphere?'}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
            {isBn
              ? 'মানসম্মত গ্যাজেট, দ্রুত ডেলিভারি এবং বিশ্বস্ত কাস্টমার সার্ভিসের এক অনন্য সমন্বয়।'
              : 'Trusted across Bangladesh for authentic electronics, fair pricing, and responsive after-sales care.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5">
          {/* Left Column: 2 Tall Centered-Icon Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 lg:gap-5">
            {leftCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  className="group rounded-[24px] lg:rounded-[30px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 hover:border-[#B91C1C]/45 p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-3 transition-colors shadow-xs"
                >
                  <div className="w-12 h-12 rounded-2xl bg-black text-white dark:bg-white dark:text-black group-hover:bg-[#B91C1C] group-hover:text-white flex items-center justify-center shadow-md transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-black dark:text-white">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-[13.5px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right Column: 4 Horizontal Left-Icon Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-3.5 sm:gap-4">
            {rightCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  className="group rounded-[22px] lg:rounded-[26px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-4 sm:p-5 flex items-start gap-4 hover:border-[#B91C1C]/45 transition-colors shadow-xs"
                >
                  <div className="w-11 h-11 rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-black dark:text-white group-hover:bg-[#B91C1C] group-hover:text-white group-hover:border-[#B91C1C] flex items-center justify-center shrink-0 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-black text-black dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Monochrome Interactive 2-Column FAQ Accordion (10 Real NS TechSphere FAQs) */
export function HomeFaqSection() {
  const { language, settings } = useApp();
  const isBn = language === 'bn';
  const insideFee = settings?.shipping?.inside_dhaka_fee ?? 70;
  const outsideFee = settings?.shipping?.outside_dhaka_fee ?? 130;
  const phone = settings?.general?.phone || '01642603236';

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: isBn ? 'NS TechSphere-এ কীভাবে অর্ডার করবো?' : 'How do I place an order on NS TechSphere?',
      a: isBn
        ? 'পছন্দের পণ্যটি সিলেক্ট করে "এখনই কিনুন" বা "কার্টে যোগ করুন" বাটনে ক্লিক করুন। এরপর আপনার নাম, মোবাইল নম্বর ও ডেলিভারি ঠিকানা দিয়ে অর্ডার নিশ্চিত করুন — কোনো অ্যাকাউন্ট ছাড়াই অর্ডার করা যায়!'
        : 'Simply pick your product, tap "Buy Now" or "Add to Cart", enter your name, phone number, and delivery address, and confirm — no account required!',
    },
    {
      q: isBn ? 'ক্যাশ অন ডেলিভারি (COD) সুবিধা কি আছে?' : 'Do you offer Cash on Delivery across Bangladesh?',
      a: isBn
        ? 'হ্যাঁ! আমরা ঢাকার ভেতরে এবং বাংলাদেশের ৬৪টি জেলায় সম্পূর্ণ ক্যাশ অন ডেলিভারি (COD) সুবিধা দিই। এছাড়াও বিকাশ ও নগদে পেমেন্ট করতে পারবেন।'
        : 'Yes! We offer Cash on Delivery in Dhaka and across all 64 districts of Bangladesh, alongside bKash and Nagad payment options.',
    },
    {
      q: isBn ? 'ডেলিভারি চার্জ কত এবং কতদিন সময় লাগে?' : 'What are the delivery charges and delivery times?',
      a: isBn
        ? `ঢাকার ভেতরে ডেলিভারি চার্জ ৳${insideFee} (সময় ২৪–৪৮ ঘণ্টা) এবং ঢাকার বাইরে সারাদেশে ৳${outsideFee} (সময় ২–৪ কর্মদিবস)। এছাড়া "ফ্রি ডেলিভারি" ব্যাজযুক্ত পণ্যে কোনো ডেলিভারি চার্জ লাগে না!`
        : `Inside Dhaka delivery is ৳${insideFee} (24–48 hours) and outside Dhaka is ৳${outsideFee} (2–4 business days). Products marked "Free Delivery" ship completely free!`,
    },
    {
      q: isBn ? 'সব পণ্য কি ১০০% অরিজিনাল?' : 'Are all products on NS TechSphere 100% genuine?',
      a: isBn
        ? 'অবশ্যই! আমরা প্রতিটি পণ্য সরাসরি অনুমোদিত ও বিশ্বস্ত সোর্স থেকে সংগ্রহ করি এবং পাঠানোর আগে আমাদের টিম দ্বারা কোয়ালিটি চেক করা হয়।'
        : 'Absolutely. Every item is sourced from trusted suppliers and checked by our quality team before packing and dispatch.',
    },
    {
      q: isBn ? 'ওয়ারেন্টি বা রিপ্লেসমেন্ট পলিসি কী?' : 'What is your warranty and replacement policy?',
      a: isBn
        ? 'কোনো পণ্যে উৎপাদনজনিত ত্রুটি থাকলে ডেলিভারি পাওয়ার ৭ দিনের মধ্যে সহজ রিপ্লেসমেন্ট সুবিধা পাবেন। এছাড়া ব্র্যান্ডভেদে অফিশিয়াল ওয়ারেন্টি সাপোর্ট তো থাকছেই।'
        : 'If an item arrives defective or damaged, we provide a hassle-free 7-day replacement plus applicable official brand warranty support.',
    },
    {
      q: isBn ? 'আমার অর্ডারটির বর্তমান অবস্থা কীভাবে জানবো?' : 'How can I track my order status?',
      a: isBn
        ? 'আমাদের ওয়েবসাইটের প্রোফাইল মেনুর "অর্ডার ট্র্যাক করুন" পেজে গিয়ে আপনার অর্ডার নম্বর বা ফোন নম্বর দিলেই রিয়েল-টাইম ডেলিভারি স্ট্যাটাস দেখতে পারবেন।'
        : 'Open "Track My Order" from the Profile menu and enter your order ID or phone number anytime to see live confirmation and courier updates.',
    },
    {
      q: isBn ? 'ডেলিভারির সময় কি পণ্য চেক করে নেওয়া যাবে?' : 'Can I check my product upon delivery?',
      a: isBn
        ? 'হ্যাঁ, ডেলিভারি ম্যান উপস্থিত থাকা অবস্থায় পার্সেলটি খুলে পণ্যের বাহ্যিক অবস্থা ও মডেলের মিল যাচাই করে রিসিভ করতে পারবেন।'
        : 'Yes, you may inspect the package exterior and verify the correct model/item with the delivery agent upon arrival.',
    },
    {
      q: isBn ? 'অর্ডার কনফার্ম করার পর ঠিকানা পরিবর্তন করা যাবে কি?' : 'Can I update my delivery address after ordering?',
      a: isBn
        ? `পণ্য কুরিয়ারে হ্যান্ডওভার হওয়ার আগে আমাদের হটলাইন বা হোয়াটসঅ্যাপে (${phone}) মেসেজ করলে আমরা তাৎক্ষণিকভাবে আপনার ঠিকানা আপডেট করে দেবো।`
        : `Yes! Just message us on WhatsApp or call ${phone} before dispatch and our support team will update your address immediately.`,
    },
    {
      q: isBn ? 'পাইকারি বা কর্পোরেট অর্ডারে কি বিশেষ ছাড় পাওয়া যায়?' : 'Do you offer discounts for bulk or corporate orders?',
      a: isBn
        ? 'হ্যাঁ, একাধিক পণ্য বা কর্পোরেট গিফটের জন্য আমাদের "যোগাযোগ" পেজ বা হোয়াটসঅ্যাপে যোগাযোগ করলে বিশেষ ডিসকাউন্ট দেওয়া হয়।'
        : 'Yes! Reach out via our Contact page or WhatsApp for tailored pricing on bulk quantities and corporate tech gifts.',
    },
    {
      q: isBn ? 'কাস্টমার সাপোর্টের সাথে কীভাবে যোগাযোগ করবো?' : 'How can I reach NS TechSphere customer care?',
      a: isBn
        ? `যেকোনো সহায়তার জন্য সরাসরি কল বা হোয়াটসঅ্যাপ করুন ${phone} নম্বরে অথবা আমাদের "যোগাযোগ করুন" পেজ থেকে মেসেজ পাঠান।`
        : `You can call or WhatsApp us directly at ${phone}, or send a message through our Contact page — we respond quickly every day.`,
    },
  ];

  return (
    <section className="w-full py-4 sm:py-6">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="text-xl sm:text-3xl font-black tracking-tight text-black dark:text-white">
            {isBn ? 'সাধারণ জিজ্ঞাসা (FAQs)' : 'Frequently Asked Questions (FAQs)'}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
            {isBn
              ? 'অর্ডার, ডেলিভারি, ওয়ারেন্টি ও পেমেন্ট সম্পর্কিত আপনার সব প্রশ্নের উত্তর।'
              : 'Quick answers about ordering, nationwide delivery, payments, and warranty at NS TechSphere.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4 items-start">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl md:rounded-[22px] bg-white dark:bg-neutral-950 border transition-all duration-200 ${
                  isOpen
                    ? 'border-black dark:border-white shadow-sm'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-[#B91C1C]/45'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 sm:py-4 text-left focus:outline-none group"
                >
                  <span className="text-xs sm:text-[14px] font-bold text-black dark:text-white group-hover:text-[#B91C1C] transition-colors leading-snug">
                    {item.q}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isOpen
                        ? 'bg-black text-white dark:bg-white dark:text-black rotate-180'
                        : 'bg-neutral-100 dark:bg-neutral-900 text-black dark:text-white border border-neutral-200 dark:border-neutral-800 group-hover:bg-[#B91C1C] group-hover:text-white group-hover:border-[#B91C1C]'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4 stroke-[2.5]" />
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 sm:px-5 pb-4 pt-1 text-xs sm:text-[13px] text-neutral-600 dark:text-neutral-300 leading-relaxed border-t border-neutral-100 dark:border-neutral-900">
                      {item.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Monochrome Collapsible SEO "More About NS TechSphere" Block */
export function CollapsibleSeoAbout() {
  const { language } = useApp();
  const isBn = language === 'bn';
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="w-full py-2">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-neutral-800 dark:text-neutral-200 hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors"
        >
          <span>{isBn ? 'NS TechSphere সম্পর্কে আরও জানুন' : 'More About NS TechSphere'}</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        {expanded && (
          <div className="mt-3 rounded-[22px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 space-y-3 text-xs sm:text-[13.5px] text-neutral-600 dark:text-neutral-300 leading-relaxed shadow-xs animate-in fade-in slide-in-from-top-2 duration-200">
            <h3 className="text-sm sm:text-base font-black text-black dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-black dark:text-white shrink-0" />
              <span>
                {isBn
                  ? 'NS TechSphere — বাংলাদেশে আধুনিক গ্যাজেট ও ইলেকট্রনিক্সের বিশ্বস্ত ঠিকানা'
                  : 'NS TechSphere — Bangladesh’s Trusted Destination for Smart Gadgets & Electronics'}
              </span>
            </h3>
            <p>
              {isBn
                ? 'NS TechSphere-এ আমরা আপনার দৈনন্দিন জীবনকে আরও স্মার্ট, সহজ ও স্বাচ্ছন্দ্যময় করতে নিয়ে এসেছি শতভাগ অরিজিনাল স্মার্ট গ্যাজেট, হোম ও কিচেন অ্যাপ্লায়েন্স, ওয়্যারলেস অডিও, স্মার্টওয়াচ, চার্জিং সলিউশন এবং কম্পিউটার অ্যাক্সেসরিজ। প্রতিটি পণ্যে রয়েছে মানের নিশ্চয়তা, স্বচ্ছ মূল্য এবং নির্ভরযোগ্য ওয়ারেন্টি সাপোর্ট।'
                : 'At NS TechSphere, we bring together 100% authentic smart gadgets, home & kitchen electronics, wireless audio, wearables, power accessories, and computer gear designed to elevate everyday life across Bangladesh. Every product is curated for durability, backed by transparent pricing, nationwide Cash on Delivery, and responsive customer support.'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
