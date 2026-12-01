'use client';

import React from 'react';
import Link from 'next/link';
import { Scale, ShieldCheck, CheckCircle2, ChevronRight } from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

export default function TermsAndConditionsPage() {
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
        <span className="text-foreground font-medium">{isBn ? 'শর্তাবলী' : 'Terms & Conditions'}</span>
      </nav>

      {/* Hero Header */}
      <div className="rounded-3xl border border-neutral-200/90 dark:border-neutral-800/90 liquid-glass-elevated p-6 sm:p-10 relative overflow-hidden space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-300 dark:border-neutral-700 bg-black/5 dark:bg-white/10 text-[10px] font-bold uppercase tracking-wider text-foreground">
          <Scale className="w-3.5 h-3.5" />
          <span>{isBn ? 'আইনি চুক্তিপত্র' : 'Legal Agreement'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
          {isBn ? 'ব্যবহারের শর্তাবলী' : 'Terms & Conditions of Service'}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
          {isBn
            ? 'nstechsphere.store ব্যবহার বা অর্ডার করার আগে অনুগ্রহ করে নিচের শর্তাবলী মনোযোগ দিয়ে পড়ুন। আমাদের প্ল্যাটফর্ম ব্যবহার করার মাধ্যমে আপনি এই শর্তগুলোর সাথে একমত হচ্ছেন।'
            : 'Please review these Terms and Conditions carefully before browsing or placing orders on nstechsphere.store. By accessing our platform, you acknowledge and agree to comply with these terms.'}
        </p>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? 'অরিজিনাল ডিভাইস' : 'Authentic Devices'}</h3>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'সকল পণ্য ১০০% অরিজিনাল এবং অনুমোদিত ডিস্ট্রিবিউটর থেকে সংগৃহীত।'
              : 'All products are guaranteed genuine and sourced from official global distributors.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? 'ওয়ারেন্টি সুরক্ষা' : 'Warranty Protection'}</h3>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'অফিশিয়াল ওয়ারেন্টি ও ৭ দিনের রিপ্লেসমেন্ট পলিসি দ্বারা সুরক্ষিত।'
              : 'Products are covered by official manufacturer warranties and our 7-day replacement policy.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <Scale className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? 'প্রযোজ্য আইন' : 'Governing Law'}</h3>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'বাংলাদেশের প্রচলিত আইন ও ঢাকার আদালতের এখতিয়ারভুক্ত।'
              : 'Subject to the laws of Bangladesh and the jurisdiction of competent courts in Dhaka.'}
          </p>
        </div>
      </div>

      {/* Broad Detailed Terms Sections */}
      <div className="space-y-6 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '১. ব্যবহারকারীর যোগ্যতা ও সম্মতি' : '1. User Agreement & Eligibility'}
          </h2>
          <p>
            {isBn
              ? 'এই ওয়েবসাইট ব্যবহার ও অর্ডার করার সময় সঠিক, বর্তমান ও সম্পূর্ণ ব্যক্তিগত ও ডেলিভারি তথ্য প্রদান করা আবশ্যক।'
              : 'By using this website, you certify that you are at least 18 years of age or possess legal parental or guardian consent to conduct commercial transactions in Bangladesh. You agree to provide accurate, current, and complete personal and delivery information during the checkout process.'}
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '২. মূল্য, স্পেসিফিকেশন ও স্টক' : '2. Pricing, Specifications & Availability'}
          </h2>
          <p>
            {isBn
              ? 'ওয়েবসাইটের সকল মূল্য বাংলাদেশী টাকায় (৳) প্রদর্শিত। কোনো অনাকাঙ্ক্ষিত টাইপোগ্রাফিকাল ত্রুটি বা স্টক শেষ হয়ে গেলে NS TechSphere গ্রাহককে জানিয়ে অর্ডার সংশোধন বা বাতিলের অধিকার সংরক্ষণ করে।'
              : 'All prices listed on nstechsphere.store are in Bangladeshi Taka (BDT ৳) and include applicable trade taxes unless explicitly stated otherwise. In the unlikely event of a typographical pricing error or sudden supplier stock exhaustion, NS TechSphere reserves the right to cancel or amend the order and promptly notify the customer.'}
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '৩. অর্ডার কনফার্মেশন' : '3. Order Confirmation & Acceptance'}
          </h2>
          <p>
            {isBn
              ? 'স্টক যাচাই ও ফোনে কনফার্মেশনের পর অর্ডার চূড়ান্ত হিসেবে গৃহীত হয়। সন্দেহজনক বা ভুয়া অর্ডার বাতিল করার অধিকার প্রতিষ্ঠান সংরক্ষণ করে।'
              : 'Receipt of an automated electronic order summary does not constitute final binding acceptance. Order confirmation occurs once our verification team validates stock availability and customer telephone contact.'}
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '৪. পেমেন্ট ও ক্যাশ অন ডেলিভারি (COD)' : '4. Payment Terms & Cash on Delivery (COD)'}
          </h2>
          <p>
            {isBn
              ? 'ক্যাশ অন ডেলিভারি অর্ডারে পার্সেল হাতে পাওয়ার পর ডেলিভারি প্রতিনিধির কাছে সম্পূর্ণ টাকা পরিশোধ করতে হবে। বিশেষ ক্ষেত্রে অগ্রিম ডেলিভারি চার্জ প্রযোজ্য হতে পারে।'
              : 'For Cash on Delivery (COD) orders, payment must be handed in full to the authorized courier agent upon parcel arrival. For high-value custom tech gear or specific remote delivery locations, an advance delivery charge token may be requested prior to dispatch.'}
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '৫. রিটার্ন, ওয়ারেন্টি ও রিপ্লেসমেন্ট' : '5. Returns, Warranty & Replacement'}
          </h2>
          <p>
            {isBn ? (
              <>
                রিটার্ন ও রিপ্লেসমেন্ট সংক্রান্ত সকল নিয়মাবলী আমাদের{' '}
                <Link href="/return-policy" className="underline font-bold text-foreground">
                  রিটার্ন ও রিফান্ড পলিসি
                </Link>{' '}
                অনুযায়ী পরিচালিত হয়।
              </>
            ) : (
              <>
                Returns and replacements are governed strictly by our transparent{' '}
                <Link href="/return-policy" className="underline font-bold text-foreground">
                  Return & Refund Policy
                </Link>
                . Customers are entitled to a 7-day replacement window for factory-proven manufacturing defects, subject to intact original packaging and warranty materials.
              </>
            )}
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '৬. যোগাযোগ ও আইনি নোটিশ' : '6. Contact & Legal Notices'}
          </h2>
          <div className="p-4 rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/70 border border-neutral-200/60 dark:border-neutral-800 text-xs space-y-1">
            <p className="font-bold text-foreground">
              {isBn ? 'NS TechSphere লিগ্যাল ও কমপ্লায়েন্স' : 'NS TechSphere Legal & Compliance'}
            </p>
            <p>
              {isBn
                ? 'মতিঝিল বাণিজ্যিক এলাকা, ঢাকা ১০০০, বাংলাদেশ'
                : 'Motijheel Commercial Area, Dhaka 1000, Bangladesh'}
            </p>
            <p>
              {isBn ? 'সরাসরি হেল্পলাইন:' : 'Direct Support Helpline:'} <strong>01642603236</strong>
            </p>
            <p>
              {isBn ? 'অফিশিয়াল ইমেইল:' : 'Official Email:'} <strong>support@nstechsphere.store</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
