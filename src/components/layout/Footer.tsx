'use client';

import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useApp } from '@/lib/context/app-context';
import { MapPin, Phone, Mail, ShieldCheck, Truck, RotateCcw } from 'lucide-react';

export function Footer() {
  const { settings, t, language } = useApp();
  const isBn = language === 'bn';

  const brandName = settings?.general?.brand_name || 'NS TechSphere';
  const phone = settings?.general?.phone || '01642603236';
  const email = settings?.general?.email || 'support@nstechsphere.store';
  const rawWhatsapp = (settings?.general?.whatsapp || '01642603236').replace(/[^0-9]/g, '');
  const cleanWhatsapp = rawWhatsapp.startsWith('01')
    ? `88${rawWhatsapp}`
    : rawWhatsapp.startsWith('880')
    ? rawWhatsapp
    : '8801642603236';

  const aboutLinks = [
    { href: '/about-us', label: isBn ? 'আমাদের সম্পর্কে' : 'About Us' },
    { href: '/contact', label: isBn ? 'যোগাযোগ করুন' : 'Contact Us' },
    { href: '/products', label: isBn ? 'সকল পণ্য' : 'All Products' },
    { href: '/new-arrivals', label: isBn ? 'নতুন গ্যাজেট' : 'New Arrivals' },
    { href: '/best-sellers', label: isBn ? 'সেরা পণ্য' : 'Best Sellers' },
    { href: '/deals', label: isBn ? 'অফার ও ডিসকাউন্ট' : 'Deals & Offers' },
    { href: '/track-order', label: isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track My Order' },
  ];

  const policyLinks = [
    { href: '/privacy-policy', label: isBn ? 'প্রাইভেসি পলিসি' : 'Privacy Policy' },
    { href: '/shipping-policy', label: isBn ? 'ডেলিভারি নীতিমালা' : 'Delivery Policy' },
    { href: '/return-policy', label: isBn ? 'রিটার্ন ও রিফান্ড পলিসি' : 'Return & Refund Policy' },
    { href: '/terms-and-conditions', label: isBn ? 'ব্যবহারের শর্তাবলী' : 'Terms & Conditions' },
    { href: '/account', label: isBn ? 'আমার অ্যাকাউন্ট' : 'My Account' },
    { href: '/account/orders', label: isBn ? 'আমার অর্ডারসমূহ' : 'My Orders' },
    { href: '/account/wishlist', label: isBn ? 'পছন্দের তালিকা' : 'Wishlist' },
  ];

  const socialChannels = [
    {
      name: 'Facebook',
      href: settings?.social?.facebook || 'https://www.facebook.com/nstechsphere',
      bg: 'bg-[#1877F2]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
          <path d="M13.5 21v-8.2h2.7l.4-3.2h-3.1V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      href: settings?.social?.instagram || 'https://www.instagram.com/nstechsphere/',
      bg: 'bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      ),
    },
    {
      name: 'TikTok',
      href: 'https://www.tiktok.com/@nstechsphere',
      bg: 'bg-[#111111]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      ),
    },
    {
      name: 'YouTube',
      href: settings?.social?.youtube || 'https://www.youtube.com/@nstechsphere',
      bg: 'bg-[#FF0000]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: 'https://www.linkedin.com/company/nstechsphere',
      bg: 'bg-[#0A66C2]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      name: 'WhatsApp',
      href: `https://wa.me/${cleanWhatsapp}`,
      bg: 'bg-[#25D366]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
        </svg>
      ),
    },
  ];

  return (
    <footer className="w-full bg-[#f3f5f7] dark:bg-neutral-950 pt-6 sm:pt-8 pb-24 md:pb-8 border-t border-neutral-200/70 dark:border-neutral-900">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-4">
        {/* Top White Rounded Card with Flowing Colorful Water Waves */}
        <div className="relative overflow-hidden rounded-[24px] sm:rounded-[30px] bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-[0_6px_30px_rgba(15,23,42,0.04)] dark:shadow-[0_6px_30px_rgba(0,0,0,0.35)]">
          {/* Layered Animated Colorful Water Waves Backdrop */}
          <div
            className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-56 sm:h-64 overflow-hidden z-0"
            aria-hidden="true"
          >
            {/* Wave Layer 1 (Back - Soft Cyan / Teal / Warm Coral) */}
            <div className="absolute inset-x-0 bottom-0 h-52 sm:h-60 w-[200%] flex footer-wave-slow opacity-[0.16] dark:opacity-[0.14]">
              <svg
                viewBox="0 0 1440 220"
                preserveAspectRatio="none"
                className="w-1/2 h-full shrink-0"
              >
                <defs>
                  <linearGradient id="nsWaveGrad1a" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="35%" stopColor="#14b8a6" />
                    <stop offset="70%" stopColor="#f97316" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#nsWaveGrad1a)"
                  d="M0,96 C240,168 480,24 720,96 C960,168 1200,24 1440,96 L1440,220 L0,220 Z"
                />
              </svg>
              <svg
                viewBox="0 0 1440 220"
                preserveAspectRatio="none"
                className="w-1/2 h-full shrink-0"
              >
                <defs>
                  <linearGradient id="nsWaveGrad1b" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="35%" stopColor="#14b8a6" />
                    <stop offset="70%" stopColor="#f97316" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#nsWaveGrad1b)"
                  d="M0,96 C240,168 480,24 720,96 C960,168 1200,24 1440,96 L1440,220 L0,220 Z"
                />
              </svg>
            </div>

            {/* Wave Layer 2 (Mid - Sky Blue / Emerald / Rose-Amber) */}
            <div className="absolute inset-x-0 bottom-0 h-44 sm:h-52 w-[200%] flex footer-wave-medium opacity-[0.17] dark:opacity-[0.15]">
              <svg
                viewBox="0 0 1440 220"
                preserveAspectRatio="none"
                className="w-1/2 h-full shrink-0"
              >
                <defs>
                  <linearGradient id="nsWaveGrad2a" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="38%" stopColor="#10b981" />
                    <stop offset="72%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#0ea5e9" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#nsWaveGrad2a)"
                  d="M0,124 C240,54 480,188 720,124 C960,54 1200,188 1440,124 L1440,220 L0,220 Z"
                />
              </svg>
              <svg
                viewBox="0 0 1440 220"
                preserveAspectRatio="none"
                className="w-1/2 h-full shrink-0"
              >
                <defs>
                  <linearGradient id="nsWaveGrad2b" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="38%" stopColor="#10b981" />
                    <stop offset="72%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#0ea5e9" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#nsWaveGrad2b)"
                  d="M0,124 C240,54 480,188 720,124 C960,54 1200,188 1440,124 L1440,220 L0,220 Z"
                />
              </svg>
            </div>

            {/* Wave Layer 3 (Front - Crisp Aqua Teal to Terracotta Wave) */}
            <div className="absolute inset-x-0 bottom-0 h-32 sm:h-40 w-[200%] flex footer-wave-fast opacity-[0.18] dark:opacity-[0.16]">
              <svg
                viewBox="0 0 1440 220"
                preserveAspectRatio="none"
                className="w-1/2 h-full shrink-0"
              >
                <defs>
                  <linearGradient id="nsWaveGrad3a" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0d9488" />
                    <stop offset="45%" stopColor="#38bdf8" />
                    <stop offset="80%" stopColor="#ea580c" />
                    <stop offset="100%" stopColor="#0d9488" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#nsWaveGrad3a)"
                  d="M0,140 C260,82 460,192 720,140 C980,82 1180,192 1440,140 L1440,220 L0,220 Z"
                />
              </svg>
              <svg
                viewBox="0 0 1440 220"
                preserveAspectRatio="none"
                className="w-1/2 h-full shrink-0"
              >
                <defs>
                  <linearGradient id="nsWaveGrad3b" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0d9488" />
                    <stop offset="45%" stopColor="#38bdf8" />
                    <stop offset="80%" stopColor="#ea580c" />
                    <stop offset="100%" stopColor="#0d9488" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#nsWaveGrad3b)"
                  d="M0,140 C260,82 460,192 720,140 C980,82 1180,192 1440,140 L1440,220 L0,220 Z"
                />
              </svg>
            </div>
          </div>

          {/* Foreground Footer Content */}
          <div className="relative z-10 px-6 sm:px-10 lg:px-12 py-8 sm:py-11">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              {/* Column 1: Brand + Contact Us + Feedback Button */}
              <div className="space-y-4">
                <BrandLogo size="md" />

                <div className="space-y-2.5 pt-1">
                  <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                    {isBn ? 'যোগাযোগ করুন' : 'Contact Us'}
                  </h4>
                  <ul className="space-y-2 text-xs sm:text-[13px] text-slate-600 dark:text-neutral-300">
                    <li className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#0f766e] dark:text-teal-400 shrink-0 mt-0.5" />
                      <span className="leading-snug">
                        {isBn
                          ? 'মতিঝিল বাণিজ্যিক এলাকা, ঢাকা ১০০০, বাংলাদেশ'
                          : settings?.general?.address ||
                            'Motijheel Commercial Area, Dhaka 1000, Bangladesh'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-[#0f766e] dark:text-teal-400 shrink-0" />
                      <a
                        href={`tel:${phone}`}
                        className="hover:text-slate-900 dark:hover:text-white transition-colors font-medium"
                      >
                        {phone}
                      </a>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-[#0f766e] dark:text-teal-400 shrink-0" />
                      <a
                        href={`mailto:${email}`}
                        className="hover:text-slate-900 dark:hover:text-white transition-colors truncate"
                      >
                        {email}
                      </a>
                    </li>
                  </ul>
                </div>

                <div className="pt-1 space-y-2">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {isBn ? 'অভিযোগ / পরামর্শ' : 'Complain / Advice'}
                  </div>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center min-w-[136px] px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#0f766e] via-[#2b7a78] to-[#dc5a38] text-white text-xs font-bold tracking-wide shadow-sm hover:brightness-110 active:scale-[0.98] transition-all"
                  >
                    {isBn ? 'মতামত জানান' : 'Feedback'}
                  </Link>
                </div>
              </div>

              {/* Column 2: About & Store Links */}
              <div className="space-y-3.5">
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  {isBn ? 'আমাদের সম্পর্কে' : 'About'}
                </h4>
                <ul className="space-y-2 text-xs sm:text-[13px] text-slate-600 dark:text-neutral-300">
                  {aboutLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="hover:text-[#0f766e] dark:hover:text-teal-400 transition-colors font-medium"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: Policies & Customer Account */}
              <div className="space-y-3.5">
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  {isBn ? 'নীতিমালা' : 'Policies'}
                </h4>
                <ul className="space-y-2 text-xs sm:text-[13px] text-slate-600 dark:text-neutral-300">
                  {policyLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="hover:text-[#0f766e] dark:hover:text-teal-400 transition-colors font-medium"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 4: Pay With + Trust Highlights + Order Tracking Button */}
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                    {isBn ? 'পেমেন্ট মাধ্যম' : 'Pay With'}
                  </h4>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[10px] font-black tracking-wider">
                      {isBn ? 'ক্যাশ অন ডেলিভারি' : 'COD'}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#E2136E]/10 border border-[#E2136E]/25 text-[#E2136E] text-[10px] font-black">
                      bKash
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#F6921E]/15 border border-[#F6921E]/30 text-[#D9531E] dark:text-[#F6921E] text-[10px] font-black">
                      Nagad
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#8C3494]/10 border border-[#8C3494]/25 text-[#8C3494] dark:text-purple-300 text-[10px] font-black">
                      Rocket
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#1A1F71]/10 border border-[#1A1F71]/20 text-[#1A1F71] dark:text-blue-300 text-[10px] font-black italic">
                      VISA
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#EB001B]/10 border border-[#F79E1B]/30 text-[#EB001B] dark:text-orange-300 text-[10px] font-black">
                      Mastercard
                    </span>
                  </div>
                </div>

                {/* Compact Store Guarantees */}
                <div className="space-y-1.5 text-[11px] sm:text-xs text-slate-600 dark:text-neutral-300">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0f766e] dark:text-teal-400 shrink-0" />
                    <span>{isBn ? '১০০% অরিজিনাল ও ওয়ারেন্টিযুক্ত পণ্য' : '100% Genuine Official Warranty'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-3.5 h-3.5 text-[#0284c7] dark:text-sky-400 shrink-0" />
                    <span>{isBn ? 'সারাদেশে দ্রুত হোম ডেলিভারি' : 'Express Nationwide Delivery'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-3.5 h-3.5 text-[#dc5a38] dark:text-orange-400 shrink-0" />
                    <span>{isBn ? '৭ দিনের সহজ রিপ্লেসমেন্ট' : '7-Day Easy Replacement'}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {isBn ? 'অর্ডার ট্র্যাকিং' : 'Order Tracking'}
                  </div>
                  <Link
                    href="/track-order"
                    className="inline-flex items-center justify-center min-w-[148px] px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#0f766e] via-[#2b7a78] to-[#dc5a38] text-white text-xs font-bold tracking-wide shadow-sm hover:brightness-110 active:scale-[0.98] transition-all"
                  >
                    {isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Your Order'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Separate Rounded White Card: Social Icons + Copyright */}
        <div className="relative overflow-hidden rounded-[22px] sm:rounded-[26px] bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-[0_4px_20px_rgba(15,23,42,0.03)] px-5 sm:px-8 py-5 sm:py-6 text-center space-y-3">
          {/* Subtle Colorful Accent Wash along bottom edge */}
          <div
            className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#06b6d4] via-[#14b8a6] via-55% to-[#ea580c] opacity-70"
            aria-hidden="true"
          />

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isBn ? 'আমাদের সাথে যুক্ত হোন' : "Let's get social"}
            </span>
            <div className="flex items-center justify-center gap-2">
              {socialChannels.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.name}
                  title={s.name}
                  className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center shadow-xs hover:scale-110 active:scale-95 transition-transform duration-200`}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-neutral-400">
            © {new Date().getFullYear()}{' '}
            <span className="font-bold text-[#0f766e] dark:text-teal-400">{brandName}</span> |{' '}
            {t.allRightsReserved}.{' '}
            <span className="text-slate-400 dark:text-neutral-500">nstechsphere.store</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
