'use client';

import React from 'react';
import Link from 'next/link';
import {
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  MessageCircle,
  CreditCard,
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

export default function ReturnPolicyPage() {
  const { language } = useApp();
  const isBn = language === 'bn';

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-neutral-400">
        <Link href="/" className="hover:text-foreground">
          {isBn ? 'হোম' : 'Home'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">
          {isBn ? 'রিটার্ন ও রিফান্ড পলিসি' : 'Return & Refund Policy'}
        </span>
      </nav>

      {/* Hero Header */}
      <div className="rounded-3xl border border-neutral-200/90 dark:border-neutral-800/90 liquid-glass-elevated p-6 sm:p-10 relative overflow-hidden space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-300 dark:border-neutral-700 bg-black/5 dark:bg-white/10 text-[10px] font-bold uppercase tracking-wider text-foreground">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{isBn ? 'গ্রাহক সুরক্ষা গ্যারান্টি' : 'Customer Protection Guarantee'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
          {isBn ? 'রিটার্ন, রিপ্লেসমেন্ট ও রিফান্ড নীতিমালা' : 'Return, Replacement & Refund Policy'}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
          {isBn ? (
            <>
              NS TechSphere-এ গ্রাহক সন্তুষ্টিই আমাদের সর্বোচ্চ অগ্রাধিকার। আমাদের প্রতিটি অরিজিনাল পণ্যে রয়েছে স্বচ্ছ <strong>৭ দিনের রিপ্লেসমেন্ট গ্যারান্টি</strong>।
            </>
          ) : (
            <>
              Customer satisfaction is our highest priority at NS TechSphere. Every authentic product purchased from us is protected by our transparent <strong>7-Day Replacement Guarantee</strong>.
            </>
          )}
        </p>
      </div>

      {/* Policy Highlights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <RotateCcw className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? '৭ দিনের সময়সীমা' : '7 Days Window'}</h3>
          <p className="text-xl font-black text-foreground">{isBn ? 'রিপ্লেসমেন্ট' : 'Replacement'}</p>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'যেকোনো ফ্যাক্টরি ত্রুটিতে ৭ দিনের মধ্যে ফ্রি রিপ্লেসমেন্ট।'
              : 'Claim free replacement within 7 days for any factory defect.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <CreditCard className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? 'দ্রুত রিফান্ড' : 'Fast Refund'}</h3>
          <p className="text-xl font-black text-foreground">{isBn ? '৩–৫ দিন' : '3–5 Days'}</p>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'বিকাশ, নগদ অথবা ব্যাংক ট্রান্সফারের মাধ্যমে সরাসরি রিফান্ড।'
              : 'Direct reimbursement via bKash, Nagad, or Bank Transfer.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? '১০০% জেনুইন' : '100% Genuine'}</h3>
          <p className="text-xl font-black text-foreground">{isBn ? 'ওয়ারেন্টি' : 'Warranty'}</p>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'প্রতিটি গ্যাজেটে অফিশিয়াল ব্র্যান্ড ওয়ারেন্টি সাপোর্ট রয়েছে।'
              : 'All gadgets carry original official brand warranty support.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <MessageCircle className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? 'লাইভ সাপোর্ট' : 'Live Support'}</h3>
          <p className="text-xl font-black text-foreground">{isBn ? 'হোয়াটসঅ্যাপ' : 'WhatsApp'}</p>
          <p className="text-xs text-neutral-400">
            {isBn
              ? '01642603236 নম্বরে দ্রুত ও সরাসরি সমাধান।'
              : 'Instant resolution through our dedicated helpline 01642603236.'}
          </p>
        </div>
      </div>

      {/* Step by Step Return Process */}
      <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-6">
        <div>
          <h2 className="text-base sm:text-xl font-black text-foreground">
            {isBn
              ? 'কীভাবে রিটার্ন বা রিপ্লেসমেন্ট আবেদন করবেন (ধাপে ধাপে)'
              : 'How to Request a Return or Replacement (Step-by-Step)'}
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            {isBn
              ? 'সহজে সমাধানের জন্য নিচের ধাপগুলো অনুসরণ করুন:'
              : 'Follow these simple steps for hassle-free claim resolution:'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          {[
            {
              n: isBn ? '১' : '1',
              t: isBn ? 'যোগাযোগ করুন' : 'Contact Us',
              d: isBn
                ? 'অর্ডার পাওয়ার ৭ দিনের মধ্যে হোয়াটসঅ্যাপ 01642603236-এ মেসেজ দিন।'
                : 'Message us on WhatsApp 01642603236 within 7 days of receiving your order.',
            },
            {
              n: isBn ? '২' : '2',
              t: isBn ? 'প্রমাণ শেয়ার করুন' : 'Share Evidence',
              d: isBn
                ? 'অর্ডার নম্বর এবং ত্রুটির ছবি বা আনবক্সিং ভিডিও পাঠান।'
                : 'Provide your order number, photos, or an unboxing video demonstrating the defect.',
            },
            {
              n: isBn ? '৩' : '3',
              t: isBn ? 'কুরিয়ার পিকআপ' : 'Courier Pickup',
              d: isBn
                ? 'আমরা আপনার ঠিকানা থেকে কুরিয়ার পিকআপ বা ড্রপ-অফের ব্যবস্থা করব।'
                : 'We arrange a courier pickup from your doorstep or provide drop-off instructions.',
            },
            {
              n: isBn ? '৪' : '4',
              t: isBn ? 'কোয়ালিটি চেক' : 'Quality Check',
              d: isBn
                ? 'পার্সেল পাওয়ার ২৪–৪৮ ঘণ্টার মধ্যে টেকনিক্যাল টিম যাচাই করবে।'
                : 'Our technical team verifies the defect within 24–48 hours of receiving the parcel.',
            },
            {
              n: isBn ? '৫' : '5',
              t: isBn ? 'রিপ্লেসমেন্ট / রিফান্ড' : 'Replacement / Refund',
              d: isBn
                ? 'নতুন ইনটেক ইউনিট পাঠানো হবে অথবা সম্পূর্ণ টাকা রিফান্ড করা হবে।'
                : 'Fresh brand-new replacement unit dispatched or full refund sent to your account.',
            },
          ].map((step) => (
            <div
              key={step.n}
              className="p-4 rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/70 border border-neutral-200/60 dark:border-neutral-800 space-y-2"
            >
              <span className="w-6 h-6 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-black flex items-center justify-center">
                {step.n}
              </span>
              <h4 className="text-xs font-bold text-foreground">{step.t}</h4>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-normal">{step.d}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Eligible vs Non-Eligible Conditions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-black text-foreground uppercase tracking-wider">
              {isBn ? 'রিটার্ন / রিপ্লেসমেন্টের যোগ্য শর্তাবলী:' : 'Eligible for Return / Replacement:'}
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-300 list-disc list-inside">
            <li>
              {isBn
                ? 'পণ্যে প্রমাণিত ফ্যাক্টরি ত্রুটি থাকলে বা ঠিকমতো কাজ না করলে।'
                : 'Product has a verified manufacturing defect or does not function as intended.'}
            </li>
            <li>
              {isBn
                ? 'ডেলিভারির আগেই পরিবহনজনিত ক্ষতি বা ভাঙা থাকলে।'
                : 'Damaged, broken, or scratched in transit prior to delivery.'}
            </li>
            <li>
              {isBn
                ? 'ভুল মডেল, কালার বা ভ্যারিয়েন্ট ডেলিভারি হলে।'
                : 'Wrong model, specification, color, or variant received.'}
            </li>
            <li>
              {isBn
                ? 'বক্সের ভেতরের মূল অ্যাক্সেসরিজ বা কেবল অনুপস্থিত থাকলে।'
                : 'Missing original accessories, cables, or manufacturer components.'}
            </li>
            <li>
              {isBn
                ? 'মূল বক্স, ওয়ারেন্টি কার্ড এবং সব অ্যাক্সেসরিজ অক্ষত থাকতে হবে।'
                : 'Original packaging, warranty card, and accessories are preserved.'}
            </li>
          </ul>
        </div>

        <div className="p-6 rounded-3xl border border-rose-500/30 bg-rose-500/5 space-y-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h3 className="text-sm font-black text-foreground uppercase tracking-wider">
              {isBn ? 'যা রিটার্ন পলিসির আওতাভুক্ত নয়:' : 'Not Covered under Return Policy:'}
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-300 list-disc list-inside">
            <li>
              {isBn
                ? 'দুর্ঘটনাবশত পড়ে ভেঙে যাওয়া, পানিতে ভেজা বা পুড়ে যাওয়ার ক্ষতি।'
                : 'Physical damage, water damage, burns, or cracks caused by accidental mishandling.'}
            </li>
            <li>
              {isBn
                ? 'অননুমোদিত বা নিম্নমানের চার্জার ব্যবহারে সৃষ্ট ক্ষতি।'
                : 'Damage resulting from using non-standard or unauthorized power adapters.'}
            </li>
            <li>
              {isBn
                ? 'অরিজিনাল বক্স, সিরিয়াল নম্বর বা অ্যাক্সেসরিজ ছাড়া ফেরত পাঠানো পণ্য।'
                : 'Products returned without original retail box, serial numbers, or accessories.'}
            </li>
            <li>
              {isBn
                ? 'পণ্য আনসিল বা ব্যবহার করার পর মত পরিবর্তন করলে।'
                : 'Change of mind after the product has been unsealed, activated, or used.'}
            </li>
          </ul>
        </div>
      </div>

      {/* Refund Method & Timelines */}
      <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-4">
        <div className="flex items-center gap-2.5">
          <CreditCard className="w-5 h-5 text-foreground" />
          <h2 className="text-base sm:text-lg font-black text-foreground">
            {isBn ? 'রিফান্ড প্রক্রিয়া ও মাধ্যমসমূহ' : 'Refund Processing & Payment Channels'}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
          {isBn
            ? 'রিফান্ড অনুমোদিত হলে সম্পূর্ণ টাকা নিচের যেকোনো মাধ্যমে ফেরত দেওয়া হয়:'
            : 'When a refund is approved (if the customer prefers a refund over a replacement or the product is out of stock), the full amount is credited via:'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-4 rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/70 border border-neutral-200/60 dark:border-neutral-800 space-y-1">
            <p className="font-bold text-xs text-foreground">{isBn ? 'বিকাশ / নগদ ওয়ালেট' : 'bKash / Nagad Wallet'}</p>
            <p className="text-[11px] text-neutral-400">
              {isBn
                ? '২৪–৪৮ ঘণ্টার মধ্যে সরাসরি আপনার পার্সোনাল নম্বরে পাঠানো হয়।'
                : 'Processed within 24–48 hours directly to your personal number.'}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/70 border border-neutral-200/60 dark:border-neutral-800 space-y-1">
            <p className="font-bold text-xs text-foreground">{isBn ? 'ব্যাংক ট্রান্সফার (EFT/NPSB)' : 'Bank Transfer (EFT/NPSB)'}</p>
            <p className="text-[11px] text-neutral-400">
              {isBn
                ? 'বাংলাদেশের যেকোনো ব্যাংকে ৩–৫ কর্মদিবসের মধ্যে প্রসেস করা হয়।'
                : 'Processed within 3–5 working banking days across Bangladesh.'}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/70 border border-neutral-200/60 dark:border-neutral-800 space-y-1">
            <p className="font-bold text-xs text-foreground">{isBn ? 'স্টোর ক্রেডিট ভাউচার' : 'Store Credit Voucher'}</p>
            <p className="text-[11px] text-neutral-400">
              {isBn
                ? 'পরবর্তী অর্ডারে ব্যবহারের জন্য তাৎক্ষণিক ভাউচার।'
                : 'Instant promo coupon with no expiration for your next gadget purchase.'}
            </p>
          </div>
        </div>
      </div>

      {/* Direct Contact Call to Action */}
      <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass-elevated flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base font-black text-foreground">
            {isBn ? 'রিটার্ন বা রিপ্লেসমেন্ট করতে চান?' : 'Need to Start a Return?'}
          </h3>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'আমাদের সাপোর্ট টিম সাথে সাথে আপনাকে সহায়তা করতে প্রস্তুত।'
              : 'Our support engineers are ready to assist you immediately.'}
          </p>
        </div>
        <a
          href="https://wa.me/8801642603236?text=Hello%20NS%20TechSphere,%20I%20would%20like%20to%20request%20a%20replacement%20or%20return."
          target="_blank"
          rel="noreferrer"
          className="px-6 py-3 rounded-2xl bg-[#25D366] text-white text-xs font-bold shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{isBn ? 'হোয়াটসঅ্যাপে চ্যাট করুন (01642603236)' : 'Chat on WhatsApp (01642603236)'}</span>
        </a>
      </div>
    </div>
  );
}
