'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Award, Truck, ChevronRight, Headphones } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useApp } from '@/lib/context/app-context';

export default function AboutUsPage() {
  const { language } = useApp();
  const isBn = language === 'bn';

  const stats = [
    { label: isBn ? 'সন্তুষ্ট গ্রাহক' : 'Happy Customers', value: isBn ? '১০,০০০+' : '10,000+' },
    { label: isBn ? 'অরিজিনাল গ্যাজেট' : 'Authentic Gadgets', value: isBn ? '৫০০+' : '500+' },
    { label: isBn ? 'জেলায় ডেলিভারি' : 'Districts Reached', value: isBn ? '৬৪/৬৪' : '64/64' },
    { label: isBn ? 'সন্তুষ্টির হার' : 'Satisfaction Rate', value: isBn ? '৯৯.৪%' : '99.4%' },
  ];

  const pillars = [
    {
      title: isBn ? '১০০% অরিজিনাল পণ্যের নিশ্চয়তা' : '100% Original Tech Guarantee',
      subtitle: isBn ? '100% Original Tech Guarantee' : '১০০% অরিজিনাল ব্র্যান্ড পণ্য',
      desc: isBn
        ? 'আমরা সরাসরি অনুমোদিত গ্লোবাল ডিস্ট্রিবিউটর থেকে পণ্য সংগ্রহ করি। প্রতিটি ডিভাইস ইনটেক সিল ও ভেরিফায়েড সিরিয়াল নম্বরসহ আসে।'
        : 'We strictly source from authorized global distributors. Every device comes with intact factory seals and verified serial numbers.',
      icon: ShieldCheck,
    },
    {
      title: isBn ? '৭ দিনের রিপ্লেসমেন্ট ও ওয়ারেন্টি' : '7-Day Replacement & Warranty',
      subtitle: isBn ? '7-Day Replacement & Warranty' : 'অফিসিয়াল ওয়ারেন্টি ও রিপ্লেসমেন্ট',
      desc: isBn
        ? 'নিশ্চিন্তে কেনাকাটা করুন। ৭ দিনের মধ্যে কোনো ফ্যাক্টরি ত্রুটি ধরা পড়লে দ্রুত নতুন পণ্যে রিপ্লেস করে দেওয়া হয়।'
        : 'Shop with absolute peace of mind. Any manufacturing defects within 7 days are promptly replaced with brand-new units.',
      icon: Award,
    },
    {
      title: isBn ? 'সারাদেশে দ্রুত কুরিয়ার ডেলিভারি' : 'Express Nationwide Delivery',
      subtitle: isBn ? 'Express Nationwide Delivery' : 'সারাদেশে দ্রুত কুরিয়ার ডেলিভারি',
      desc: isBn
        ? 'ঢাকার ভেতরে ২৪–৪৮ ঘণ্টায় এবং বাংলাদেশের ৬৪ জেলার প্রতিটি উপজেলায় ২–৪ কর্মদিবসে দ্রুত ডেলিভারি।'
        : 'Rapid 24–48 hours delivery inside Dhaka and 2–4 days across every upazila in all 64 districts of Bangladesh.',
      icon: Truck,
    },
    {
      title: isBn ? 'সার্বক্ষণিক টেকনিক্যাল সাপোর্ট' : 'Dedicated Technical Support',
      subtitle: isBn ? 'Dedicated Technical Support' : 'সর্বোচ্চ গ্রাহক সেবা ও সহায়তা',
      desc: isBn
        ? 'আমাদের অভিজ্ঞ সাপোর্ট টিম হোয়াটসঅ্যাপ ও ফোন হেল্পলাইনের মাধ্যমে যেকোনো প্রয়োজনে আপনাকে সহায়তা করতে প্রস্তুত।'
        : 'Our certified engineers and support specialists are readily available via WhatsApp and phone helpline to assist you.',
      icon: Headphones,
    },
  ];

  const brandPartners = ['Apple', 'Samsung', 'Sony', 'Anker', 'DJI', 'Logitech', 'Baseus', 'Xiaomi'];

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 sm:py-12 space-y-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-neutral-400">
        <Link href="/" className="hover:text-foreground">
          {isBn ? 'হোম' : 'Home'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{isBn ? 'আমাদের সম্পর্কে' : 'About Us'}</span>
      </nav>

      {/* Hero Header */}
      <div className="rounded-3xl border border-neutral-200/90 dark:border-neutral-800/90 liquid-glass-elevated p-6 sm:p-12 relative overflow-hidden space-y-4">
        <div className="inline-flex items-center px-3 py-1 rounded-full border border-neutral-300 dark:border-neutral-700 bg-black/5 dark:bg-white/10 text-[10px] font-bold uppercase tracking-wider text-foreground">
          <span>{isBn ? 'আমাদের গল্প ও লক্ষ্য' : 'Our Story & Mission'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground">
          {isBn ? 'প্রযুক্তির বিশ্ব এক্সপ্লোর করুন।' : 'Explore the World of Technology.'}
        </h1>
        <p className="text-xs sm:text-base text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
          {isBn ? (
            <>
              <strong>NS TechSphere</strong> হলো বাংলাদেশের নির্ভরযোগ্য টেক স্টোর—যেখানে পাবেন ১০০% অরিজিনাল লাইফস্টাইল ইলেকট্রনিক্স, প্রিমিয়াম অডিও, স্মার্ট ওয়্যারেবল এবং কম্পিউটার অ্যাক্সেসরিজ।
            </>
          ) : (
            <>
              <strong>NS TechSphere</strong> is Bangladesh&apos;s trusted destination for genuine lifestyle electronics, audiophile sound systems, smart wearables, and computing peripherals.
            </>
          )}
        </p>
      </div>

      {/* Numerical Stats Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass text-center space-y-1"
          >
            <p className="text-2xl sm:text-3xl font-black text-foreground">{s.value}</p>
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>

      {/* The NS TechSphere Story Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
          <h2 className="text-xl sm:text-2xl font-black text-foreground">
            {isBn
              ? 'আধুনিক জীবনধারায় অরিজিনাল প্রযুক্তির ছোঁয়া'
              : 'Empowering Modern Lifestyle with Genuine Innovation'}
          </h2>
          <p>
            {isBn ? (
              <>
                ঢাকায় প্রতিষ্ঠিত <strong>NS TechSphere</strong>-এর মূল লক্ষ্য হলো নকল ইলেকট্রনিক্স দূর করে বিশ্বমানের অরিজিনাল গ্যাজেট ও প্রযুক্তি ন্যায্য মূল্যে বাংলাদেশের গ্রাহকদের হাতে পৌঁছে দেওয়া।
              </>
            ) : (
              <>
                Founded in Dhaka, Bangladesh, <strong>NS TechSphere</strong> was born out of a clear passion: to eliminate counterfeit electronics and bring world-class, authentic personal technology directly into the hands of Bangladeshi enthusiasts at honest prices.
              </>
            )}
          </p>
          <p>
            {isBn
              ? 'আপনি কনটেন্ট ক্রিয়েটর হোন, গেমার হোন বা পেশাজীবী—আমাদের প্রতিটি পণ্য কঠোর মান যাচাইয়ের পর আপনার জন্য বাছাই করা হয়।'
              : 'Whether you are a content creator looking for studio-grade microphones and drones, a gamer seeking mechanical precision, or a professional needing long-lasting fast chargers and smartwatches, we curate only genuine products that pass our strict quality benchmarks.'}
          </p>
          <div className="pt-2 flex items-center gap-3">
            <Link
              href="/products"
              className="px-5 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              {isBn ? 'সব পণ্য দেখুন' : 'Browse Catalog'}
            </Link>
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-xl liquid-glass-btn text-xs font-bold text-foreground"
            >
              {isBn ? 'যোগাযোগ করুন' : 'Get in Touch'}
            </Link>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass-elevated space-y-4">
          <div className="flex items-center gap-3">
            <BrandLogo size="md" />
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
            {isBn
              ? '"আমরা বিশ্বাস করি প্রকৃত প্রযুক্তি মানুষের জীবনকে সহজ ও সমৃদ্ধ করে। প্রতিটি গ্যাজেটের গুণগত মান ও টেকসই পারফরম্যান্সই আমাদের অঙ্গীকার।"'
              : '"We believe that true technology should inspire, empower, and deliver uncompromising durability. That is our promise with every gadget that leaves our warehouse."'}
          </p>
          <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-400">
            <p className="font-bold text-foreground">{isBn ? 'প্রধান কার্যালয়:' : 'Headquarters:'}</p>
            <p>
              {isBn
                ? 'মতিঝিল বাণিজ্যিক এলাকা, ঢাকা ১০০০, বাংলাদেশ'
                : 'Motijheel Commercial Area, Dhaka 1000, Bangladesh'}
            </p>
            <p>
              {isBn ? 'সরাসরি সাপোর্ট:' : 'Direct Support:'} 01642603236 • support@nstechsphere.store
            </p>
          </div>
        </div>
      </div>

      {/* 4 Pillars of Excellence */}
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-foreground">
            {isBn ? 'আমাদের সেবার চারটি মূল স্তম্ভ' : 'Our Four Pillars of Excellence'}
          </h2>
          <p className="text-xs text-neutral-400">
            {isBn ? 'যে মানদণ্ডে আমরা প্রতিটি অর্ডার পরিচালনা করি' : 'The standards that guide everything we do'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-foreground">{p.title}</h3>
                  <p className="text-xs text-neutral-400 font-medium">{p.subtitle}</p>
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Brand Partners Retailed */}
      <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-neutral-400 text-center">
          {isBn ? 'অনুমোদিত ও জনপ্রিয় গ্লোবাল ব্র্যান্ডসমূহ' : 'Authorized & Genuine Global Brands'}
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {brandPartners.map((b) => (
            <span
              key={b}
              className="px-4 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-xs font-bold text-foreground"
            >
              {b}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
