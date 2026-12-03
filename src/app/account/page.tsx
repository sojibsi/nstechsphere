'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/app-context';
import { Package, Heart, MapPin, ArrowRight } from 'lucide-react';

export default function AccountOverviewPage() {
  const { wishlist, language, t } = useApp();
  const isBn = language === 'bn';

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-1 pb-8 space-y-6">
      <div className="text-center flex flex-col items-center space-y-1 pb-4 border-b border-neutral-200/80 dark:border-neutral-800">
        <span className="text-[10.5px] font-bold uppercase tracking-wider text-neutral-400">
          {isBn ? 'কাস্টমার পোর্টাল' : 'Customer Portal'}
        </span>
        <h1 className="text-xl sm:text-2xl md:text-[30px] font-black tracking-tight text-foreground leading-tight">
          {t.myAccount}
        </h1>
        <p className="text-xs sm:text-[13px] text-neutral-500 dark:text-neutral-400 max-w-xl">
          {isBn
            ? 'আপনার অর্ডার ইতিহাস, সংরক্ষিত ঠিকানা এবং পছন্দের তালিকা পরিচালনা করুন।'
            : 'Manage your personal electronics orders, saved delivery addresses, and wishlist.'}
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Link
          href="/account/orders"
          className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/40 hover:border-black dark:hover:border-white transition-smooth group"
        >
          <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center text-foreground mb-4">
            <Package className="w-5 h-5" />
          </div>
          <div className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
            {isBn ? 'অর্ডার ইতিহাস' : 'Order History'}
          </div>
          <div className="text-xl font-black text-foreground mt-1 group-hover:underline flex items-center justify-between">
            <span>{isBn ? 'অর্ডার দেখুন' : 'View Orders'}</span>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          href="/account/wishlist"
          className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/40 hover:border-black dark:hover:border-white transition-smooth group"
        >
          <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center text-foreground mb-4">
            <Heart className="w-5 h-5" />
          </div>
          <div className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
            {isBn ? 'সংরক্ষিত পণ্য' : 'Saved Items'}
          </div>
          <div className="text-xl font-black text-foreground mt-1 group-hover:underline flex items-center justify-between">
            <span>
              {isBn
                ? `উইশলিস্টে ${wishlist.length}টি`
                : `${wishlist.length} in Wishlist`}
            </span>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          href="/account/addresses"
          className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/40 hover:border-black dark:hover:border-white transition-smooth group"
        >
          <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center text-foreground mb-4">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
            {isBn ? 'ডেলিভারি ঠিকানা' : 'Shipping Locations'}
          </div>
          <div className="text-xl font-black text-foreground mt-1 group-hover:underline flex items-center justify-between">
            <span>{t.savedAddresses}</span>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>

      {/* Account Info Box */}
      <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/40 p-6 sm:p-8 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
          {isBn ? 'প্রোফাইল তথ্য' : 'Profile Details'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-neutral-500">
          <div>
            <span className="font-semibold text-neutral-400 block mb-1">
              {isBn ? 'অ্যাকাউন্টের ধরন' : 'Account Role'}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-900 font-mono font-bold text-foreground">
              {isBn ? 'কাস্টমার (স্ট্যান্ডার্ড)' : 'Customer (Standard)'}
            </span>
          </div>
          <div>
            <span className="font-semibold text-neutral-400 block mb-1">
              {isBn ? 'লোকেশন ও মুদ্রা' : 'Market Location'}
            </span>
            <span className="text-foreground font-medium">
              {isBn ? 'বাংলাদেশ (BDT ৳)' : 'Bangladesh (BDT)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
