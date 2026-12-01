'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, Eye, UserCheck, ChevronRight } from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

export default function PrivacyPolicyPage() {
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
        <span className="text-foreground font-medium">{isBn ? 'প্রাইভেসি পলিসি' : 'Privacy Policy'}</span>
      </nav>

      {/* Hero Header */}
      <div className="rounded-3xl border border-neutral-200/90 dark:border-neutral-800/90 liquid-glass-elevated p-6 sm:p-10 relative overflow-hidden space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-300 dark:border-neutral-700 bg-black/5 dark:bg-white/10 text-[10px] font-bold uppercase tracking-wider text-foreground">
          <Lock className="w-3.5 h-3.5" />
          <span>{isBn ? 'তথ্য সুরক্ষা ও গোপনীয়তা' : 'Data Protection & Privacy'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
          {isBn ? 'প্রাইভেসি পলিসি' : 'Privacy Policy'}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
          {isBn
            ? 'NS TechSphere (nstechsphere.store)-এ আমরা আপনার ব্যক্তিগত তথ্যের গোপনীয়তাকে সর্বোচ্চ গুরুত্ব দিই এবং আধুনিক ডিজিটাল নিরাপত্তা মানদণ্ড অনুযায়ী তা সংরক্ষণ করি।'
            : 'At NS TechSphere (nstechsphere.store), we respect your personal privacy and are committed to safeguarding your personal information in accordance with national and international digital data security standards.'}
        </p>
      </div>

      {/* Privacy Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? '২৫৬-বিট SSL নিরাপত্তা' : '256-Bit SSL Security'}</h3>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'ক্রেতার সকল চেকআউট ও যোগাযোগের তথ্য সম্পূর্ণ এনক্রিপ্টেড থাকে।'
              : 'All customer checkout data and contact information are encrypted end-to-end.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <Eye className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? 'কোনো স্প্যাম নয়' : 'No Spam Policy'}</h3>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'আমরা কখনোই আপনার মোবাইল নম্বর বা ইমেইল তৃতীয় পক্ষের কাছে বিক্রি বা শেয়ার করি না।'
              : 'We never sell, rent, or trade your contact number or email to third-party telemarketers.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <UserCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">{isBn ? 'আপনার পূর্ণ নিয়ন্ত্রণ' : 'Your Control & Rights'}</h3>
          <p className="text-xs text-neutral-400">
            {isBn
              ? 'আপনি যেকোনো সময় আপনার তথ্য আপডেট বা মুছে ফেলার অনুরোধ করতে পারবেন।'
              : 'You may update, request export, or delete your account records at any time.'}
          </p>
        </div>
      </div>

      {/* Broad Detailed Policy Sections */}
      <div className="space-y-6 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '১. আমরা কী কী তথ্য সংগ্রহ করি' : '1. Information We Collect'}
          </h2>
          <p>
            {isBn
              ? 'nstechsphere.store-এ অর্ডার সম্পন্ন করা এবং উন্নত সেবা নিশ্চিত করার জন্য আমরা প্রয়োজনীয় তথ্য সংগ্রহ করি:'
              : 'When you visit, browse, or place an order on nstechsphere.store, we collect relevant information to fulfill your orders and enhance your shopping experience:'}
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-1">
            <li>
              <strong>{isBn ? 'ব্যক্তিগত যোগাযোগের তথ্য:' : 'Personal Contact Data:'}</strong>{' '}
              {isBn
                ? 'নাম, মোবাইল নম্বর, ইমেইল এবং ডেলিভারি ঠিকানা (বিভাগ, জেলা, থানা ও পূর্ণ ঠিকানা)।'
                : 'Name, phone number, email address, delivery address (division, district, area, full street address).'}
            </li>
            <li>
              <strong>{isBn ? 'অর্ডার তথ্য:' : 'Order History:'}</strong>{' '}
              {isBn
                ? 'ক্রয়কৃত পণ্য, পরিমাণ, অর্ডারের সময় এবং পেমেন্ট পদ্ধতি।'
                : 'Products purchased, quantities, timestamps, transaction amounts, payment method selected.'}
            </li>
            <li>
              <strong>{isBn ? 'কারিগরি তথ্য:' : 'Technical Information:'}</strong>{' '}
              {isBn
                ? 'কার্ট, ভাষা ও থিম পছন্দ সংরক্ষণের জন্য ব্রাউজার স্টোরেজ ও কুকিজ।'
                : 'IP address, device type, browser variant, and cookies to remember cart items and theme preferences.'}
            </li>
          </ul>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '২. তথ্যের ব্যবহার' : '2. How We Use Your Information'}
          </h2>
          <ul className="list-disc list-inside space-y-1.5 pl-1">
            <li>{isBn ? 'অর্ডার প্রসেসিং, প্যাকিং ও নিরাপদ ডেলিভারি সম্পন্ন করতে।' : 'Processing, packing, and dispatching your ordered electronics and accessories.'}</li>
            <li>{isBn ? 'এসএমএস বা হোয়াটসঅ্যাপে অর্ডার ও ট্র্যাকিং আপডেট জানাতে।' : 'Sending SMS / WhatsApp notifications regarding order confirmation and tracking status.'}</li>
            <li>{isBn ? 'ওয়ারেন্টি সাপোর্ট ও গ্রাহক সেবা প্রদানে।' : 'Providing warranty claim processing, technical troubleshooting, and customer service.'}</li>
            <li>{isBn ? 'ভুয়া অর্ডার প্রতিরোধ এবং সাইটের নিরাপত্তা নিশ্চিত করতে।' : 'Preventing fraudulent orders and maintaining e-commerce platform security.'}</li>
          </ul>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '৩. কুরিয়ার পার্টনারের সাথে তথ্য শেয়ার' : '3. Sharing with Logistics & Payment Partners'}
          </h2>
          <p>
            {isBn
              ? 'শুধুমাত্র আপনার পার্সেল পৌঁছে দেওয়ার প্রয়োজনে নাম, ফোন নম্বর ও ঠিকানা আমাদের অনুমোদিত কুরিয়ার পার্টনারদের (Steadfast, Pathao, RedX) সাথে শেয়ার করা হয়।'
              : 'We share only necessary delivery details (name, phone number, and street address) with our contracted, vetted courier logistics services (such as Steadfast Courier, Pathao, or RedX) solely to deliver your package to your doorstep. We never sell your personal data to external advertisers.'}
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '৪. ডেটা নিরাপত্তা ও সংরক্ষণ' : '4. Data Security & Storage'}
          </h2>
          <p>
            {isBn
              ? 'আমাদের ওয়েবসাইট এন্টারপ্রাইজ-গ্রেড ক্লাউড সার্ভার, ফায়ারওয়াল এবং HTTPS SSL এনক্রিপশন দ্বারা সুরক্ষিত।'
              : 'Our web platform is hosted on resilient, enterprise-grade cloud infrastructure protected by multi-layer firewalls and HTTPS SSL encryption. Access to customer order databases is restricted strictly to authorized operational staff.'}
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
          <h2 className="text-base font-black text-foreground">
            {isBn ? '৫. যোগাযোগ ও তথ্য অধিকার' : '5. Inquiries & Data Rights'}
          </h2>
          <p>
            {isBn
              ? 'আপনার ব্যক্তিগত তথ্য সম্পর্কে কোনো প্রশ্ন বা সংশোধনের অনুরোধ থাকলে আমাদের সাথে যোগাযোগ করুন:'
              : 'If you have any questions regarding your personal information, wish to modify your stored details, or request deletion of your order records, please contact our Data Protection Officer:'}
          </p>
          <div className="p-4 rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/70 border border-neutral-200/60 dark:border-neutral-800 text-xs space-y-1">
            <p className="font-bold text-foreground">
              {isBn ? 'NS TechSphere প্রাইভেসি অফিস' : 'NS TechSphere Privacy Office'}
            </p>
            <p>
              {isBn
                ? 'মতিঝিল বাণিজ্যিক এলাকা, ঢাকা ১০০০, বাংলাদেশ'
                : 'Motijheel Commercial Area, Dhaka 1000, Bangladesh'}
            </p>
            <p>
              {isBn ? 'হোয়াটসঅ্যাপ / ফোন:' : 'WhatsApp / Phone:'} <strong>01642603236</strong>
            </p>
            <p>
              {isBn ? 'ইমেইল:' : 'Email:'} <strong>support@nstechsphere.store</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
