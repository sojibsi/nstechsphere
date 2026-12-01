'use client';

import React from 'react';
import Link from 'next/link';
import {
  Truck,
  ShieldCheck,
  Clock,
  MapPin,
  Package,
  AlertCircle,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

export default function ShippingPolicyPage() {
  const { language, settings } = useApp();
  const isBn = language === 'bn';
  const insideFee = settings?.shipping?.inside_dhaka_fee ?? 70;
  const outsideFee = settings?.shipping?.outside_dhaka_fee ?? 130;

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-neutral-400">
        <Link href="/" className="hover:text-foreground">
          {isBn ? 'হোম' : 'Home'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">
          {isBn ? 'শিপিং ও ডেলিভারি নীতিমালা' : 'Shipping & Delivery Policy'}
        </span>
      </nav>

      {/* Hero Header */}
      <div className="rounded-3xl border border-neutral-200/90 dark:border-neutral-800/90 liquid-glass-elevated p-6 sm:p-10 relative overflow-hidden space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-300 dark:border-neutral-700 bg-black/5 dark:bg-white/10 text-[10px] font-bold uppercase tracking-wider text-foreground">
          <Truck className="w-3.5 h-3.5" />
          <span>{isBn ? 'সারাদেশে দ্রুত ডেলিভারি' : 'Nationwide Logistics'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
          {isBn ? 'শিপিং ও ডেলিভারি নীতিমালা' : 'Shipping & Delivery Policy'}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
          {isBn
            ? 'NS TechSphere-এ আমরা বাংলাদেশের ৬৪টি জেলায় নিরাপদে ও দ্রুততার সাথে ১০০% অরিজিনাল গ্যাজেট ও ইলেকট্রনিক্স পৌঁছে দিয়ে থাকি।'
            : 'At NS TechSphere, we take pride in delivering 100% authentic gadgets and high-performance electronics safely and swiftly to all 64 districts of Bangladesh.'}
        </p>
      </div>

      {/* Core Delivery Highlights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">
            {isBn ? 'ঢাকা সিটির ভেতরে' : 'Inside Dhaka City'}
          </h3>
          <p className="text-xl font-black text-foreground">৳{insideFee}</p>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'অর্ডার কনফার্মেশনের ২৪–৪৮ ঘণ্টার মধ্যে ডেলিভারি।'
              : 'Estimated delivery within 24–48 hours after confirmation.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">
            {isBn ? 'ঢাকার বাইরে (৬৪ জেলা)' : 'Outside Dhaka (64 Districts)'}
          </h3>
          <p className="text-xl font-black text-foreground">৳{outsideFee}</p>
          <p className="text-xs text-neutral-400">
            {isBn
              ? '২–৪ কর্মদিবসের মধ্যে নির্ভরযোগ্য কুরিয়ার ডেলিভারি।'
              : 'Reliable nationwide courier within 2–4 working days.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">
            {isBn ? 'ক্যাশ অন ডেলিভারি (COD)' : 'Cash On Delivery (COD)'}
          </h3>
          <p className="text-xl font-black text-foreground">
            {isBn ? 'উপলব্ধ' : 'Available'}
          </p>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'পণ্য হাতে পেয়ে নিরাপদে মূল্য পরিশোধ করুন।'
              : 'Pay safely upon receiving your parcel at your doorstep.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">
            {isBn ? 'ফ্রি ডেলিভারি সুবিধা' : 'Free Delivery Tier'}
          </h3>
          <p className="text-xl font-black text-foreground">
            {isBn ? 'নির্বাচিত পণ্যে ৳০' : 'Selected Items ৳0'}
          </p>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'ফ্রি ডেলিভারি ব্যাজযুক্ত পণ্যে কোনো ডেলিভারি চার্জ নেই।'
              : 'Enjoy complimentary delivery on Free Delivery badge products.'}
          </p>
        </div>
      </div>

      {/* Broad Detailed Sections */}
      <div className="space-y-8">
        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-4">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-foreground" />
            <h2 className="text-base sm:text-lg font-black text-foreground">
              {isBn
                ? '১. অর্ডার প্রসেসিং ও ডিসপ্যাচ সময়সূচী'
                : '1. Order Processing & Dispatch Timelines'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {isBn
              ? 'nstechsphere.store-এ প্রতিটি অর্ডার করার সাথে সাথে স্টক যাচাই ও দ্রুত ভেরিফিকেশন করা হয়।'
              : 'All orders placed on nstechsphere.store undergo immediate stock validation and fraud verification.'}
          </p>
          <ul className="space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 list-disc list-inside">
            <li>
              <strong>{isBn ? 'কাট-অফ সময়:' : 'Cut-off Time:'}</strong>{' '}
              {isBn
                ? 'বিকাল ৪:০০টার আগে করা অর্ডারগুলো একই কর্মদিবসে কুরিয়ারে হস্তান্তর করা হয়।'
                : 'Orders placed before 4:00 PM are processed and handed over to our courier partners on the same business day.'}
            </li>
            <li>
              <strong>{isBn ? 'অর্ডার কনফার্মেশন:' : 'Order Confirmation:'}</strong>{' '}
              {isBn
                ? 'সঠিক ঠিকানা নিশ্চিত করতে আমাদের টিম কল বা এসএমএস-এর মাধ্যমে অর্ডার কনফার্ম করে।'
                : 'Our team will confirm high-value or COD orders via a quick verification call or SMS to ensure accurate address details.'}
            </li>
            <li>
              <strong>{isBn ? 'সরকারি ছুটি:' : 'Holidays & Weekends:'}</strong>{' '}
              {isBn
                ? 'সরকারি ছুটি, প্রাকৃতিক দুর্যোগ বা উৎসবের সময়ে ডেলিভারি সময় সামান্য পরিবর্তিত হতে পারে।'
                : 'Delivery schedules may occasionally vary during government holidays, severe weather conditions, or festive seasons.'}
            </li>
          </ul>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-4">
          <div className="flex items-center gap-2.5">
            <Truck className="w-5 h-5 text-foreground" />
            <h2 className="text-base sm:text-lg font-black text-foreground">
              {isBn ? '২. বিশ্বস্ত কুরিয়ার পার্টনারসমূহ' : '2. Trusted Courier Partners'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {isBn
              ? 'দ্রুত ও নিরাপদ ডেলিভারির জন্য আমরা বাংলাদেশের শীর্ষ কুরিয়ার সার্ভিসগুলোর সাথে কাজ করি:'
              : 'We partner with Bangladesh’s leading logistics networks to guarantee rapid parcel transit and real-time electronic tracking:'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-center font-bold text-xs text-foreground">
              Steadfast Courier
            </div>
            <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-center font-bold text-xs text-foreground">
              Pathao Courier
            </div>
            <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-center font-bold text-xs text-foreground">
              RedX Delivery
            </div>
            <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-center font-bold text-xs text-foreground">
              Paperfly Private Ltd
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-4">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-foreground" />
            <h2 className="text-base sm:text-lg font-black text-foreground">
              {isBn ? '৩. নিরাপদ প্যাকেজিং ও সুরক্ষা' : '3. Packaging & Fragile Device Handling'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {isBn
              ? 'প্রতিটি ইলেকট্রনিক গ্যাজেট মাল্টি-লেয়ার বাবল র‍্যাপ, মজবুত বক্স এবং সিকিউরিটি টেপ দিয়ে সুরক্ষিতভাবে প্যাক করা হয়।'
              : 'Every gadget, smart watch, drone, or high-fidelity audio gear is packed in shock-absorbing multi-layer bubble wrap, reinforced corrugated boxes, and sealed with tamper-evident security tape.'}
          </p>
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-neutral-700 dark:text-neutral-300 space-y-1">
            <p className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <AlertCircle className="w-4 h-4" />
              <span>
                {isBn
                  ? 'ডেলিভারির সময় পার্সেল যাচাই করুন:'
                  : 'Inspection on Delivery Recommended:'}
              </span>
            </p>
            <p>
              {isBn
                ? 'ডেলিভারি এজেন্টের সামনে পার্সেলের বাইরের সিল যাচাই করুন। সিল ছেঁড়া বা ক্ষতিগ্রস্ত থাকলে পার্সেল গ্রহণ করবেন না এবং সাথে সাথে 01642603236 নম্বরে জানান।'
                : 'Please inspect the outer packaging in front of the delivery agent. If the security seal is broken or tampered with, do not accept the package and notify us immediately at 01642603236.'}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-4">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-foreground" />
            <h2 className="text-base sm:text-lg font-black text-foreground">
              {isBn ? '৪. লাইভ অর্ডার ট্র্যাকিং ও হেল্পলাইন' : '4. Real-Time Tracking & Helpline'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {isBn
              ? 'পার্সেল ডিসপ্যাচ হওয়ার পর আপনি ওয়েবসাইটের অর্ডার ট্র্যাকার থেকে সরাসরি লাইভ আপডেট দেখতে পারবেন।'
              : 'Once dispatched, you will receive an SMS containing your tracking code. You can also view live delivery steps directly through our website tracker.'}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/track-order"
              className="px-5 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              {isBn ? 'লাইভ অর্ডার ট্র্যাক করুন' : 'Track Order Live'}
            </Link>
            <a
              href="https://wa.me/8801642603236"
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-bold hover:opacity-90 transition-opacity"
            >
              {isBn ? 'হোয়াটসঅ্যাপ সাপোর্ট (01642603236)' : 'WhatsApp Support (01642603236)'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
