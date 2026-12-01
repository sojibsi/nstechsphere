'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/app-context';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  MessageCircle,
  Clock,
  ShieldCheck,
  Truck,
  RotateCcw,
  HelpCircle,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';

export default function ContactPage() {
  const { settings, showToast, language } = useApp();
  const isBn = language === 'bn';
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Order Inquiry');
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');
  const [sendViaWhatsapp, setSendViaWhatsapp] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketNumber, setTicketNumber] = useState('');
  const [submittedWhatsappUrl, setSubmittedWhatsappUrl] = useState('');

  const formatWhatsappNumber = (raw: string) => {
    let digits = (raw || '01642603236').replace(/[^0-9]/g, '');
    if (digits.startsWith('01')) digits = `88${digits}`;
    if (!digits.startsWith('880') && digits.length === 10) digits = `880${digits}`;
    return digits || '8801642603236';
  };

  const storeWhatsapp = formatWhatsappNumber(settings?.general?.whatsapp || '01642603236');
  const storePhoneDisplay = settings?.general?.phone || '01642603236';
  const storeEmailDisplay = settings?.general?.email || 'support@nstechsphere.store';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name.trim(),
          customer_phone: phone.trim(),
          customer_email: email.trim() || undefined,
          subject,
          order_number: orderNumber.trim() || undefined,
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(
          data?.error ||
            (isBn
              ? 'আপনার বার্তা পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
              : 'Could not submit your message. Please try again.'),
          'error'
        );
        return;
      }

      const tkt = data.ticket_number || '';
      setTicketNumber(tkt);

      const waLines = [
        `*New Support Inquiry (${tkt})*`,
        `Name: ${name.trim()}`,
        `Phone: ${phone.trim()}`,
        email.trim() ? `Email: ${email.trim()}` : null,
        `Topic: ${subject}`,
        orderNumber.trim() ? `Order Ref: ${orderNumber.trim()}` : null,
        `Message: ${message.trim()}`,
      ]
        .filter(Boolean)
        .join('\n');

      const waUrl = `https://wa.me/${storeWhatsapp}?text=${encodeURIComponent(waLines)}`;
      setSubmittedWhatsappUrl(waUrl);
      setSubmitted(true);
      showToast(
        isBn
          ? 'আপনার বার্তাটি সফলভাবে আমাদের সাপোর্ট ডেস্কে সংরক্ষিত হয়েছে!'
          : 'Your message has been saved to our support desk!',
        'success'
      );

      if (sendViaWhatsapp) {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
    } catch {
      showToast(
        isBn
          ? 'বার্তা পাঠানোর সময় নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।'
          : 'Network error while sending message. Please try again.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setPhone('');
    setEmail('');
    setSubject('Order Inquiry');
    setOrderNumber('');
    setMessage('');
    setTicketNumber('');
    setSubmittedWhatsappUrl('');
    setSubmitted(false);
  };

  const whatsappDirectUrl = `https://wa.me/${storeWhatsapp}?text=${encodeURIComponent(
    'Hello NS TechSphere Support, I would like to make an inquiry.'
  )}`;

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-neutral-400">
        <Link href="/" className="hover:text-foreground">
          {isBn ? 'হোম' : 'Home'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">
          {isBn ? 'সাপোর্ট ও হেল্প সেন্টার' : 'Support & Help Center'}
        </span>
      </nav>

      {/* Hero Header */}
      <div className="rounded-3xl border border-neutral-200/90 dark:border-neutral-800/90 liquid-glass-elevated p-6 sm:p-10 relative overflow-hidden space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-300 dark:border-neutral-700 bg-black/5 dark:bg-white/10 text-[10px] font-bold uppercase tracking-wider text-foreground">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{isBn ? 'গ্রাহক সেবা অগ্রাধিকার' : 'Customer First Support'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
          {isBn ? 'সাপোর্ট ও হেল্প সেন্টার' : 'Support & Help Center'}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
          {isBn
            ? 'অরিজিনাল পণ্য নির্বাচন, ওয়ারেন্টি ক্লেইম বা ডেলিভারি ট্র্যাকিং সংক্রান্ত যেকোনো সহায়তার জন্য আমাদের টেক সাপোর্ট টিম সপ্তাহে ৭ দিন আপনার পাশে আছে।'
            : 'Need assistance with genuine device selection, warranty claims, or delivery tracking? Our expert tech support team is here to assist you 7 days a week.'}
        </p>
      </div>

      {/* 4 Contact Channels Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Helpline */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <Phone className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">
            {isBn ? 'ফোন হেল্পলাইন' : 'Phone Helpline'}
          </h3>
          <p className="text-base font-bold text-foreground">{storePhoneDisplay}</p>
          <p className="text-xs text-neutral-400">
            {isBn ? 'সকাল ১০:০০ – রাত ১০:০০ (প্রতিদিন)' : '10:00 AM – 10:00 PM (Everyday)'}
          </p>
        </div>

        {/* WhatsApp */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center font-bold">
            <MessageCircle className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">
            {isBn ? 'হোয়াটসঅ্যাপ চ্যাট' : 'WhatsApp Chat'}
          </h3>
          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noreferrer"
            className="text-base font-bold text-emerald-600 dark:text-emerald-400 hover:underline block"
          >
            {settings?.general?.whatsapp || '01642603236'} ↗
          </a>
          <p className="text-xs text-neutral-400">
            {isBn ? 'তাৎক্ষণিক উত্তর ও ছবি শেয়ার সুবিধা' : 'Instant response & photo sharing'}
          </p>
        </div>

        {/* Email */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <Mail className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">
            {isBn ? 'ইমেইল সাপোর্ট' : 'Email Support'}
          </h3>
          <p className="text-xs font-bold text-foreground truncate">{storeEmailDisplay}</p>
          <p className="text-xs text-neutral-400">
            {isBn ? '৪–৬ কর্মঘণ্টার মধ্যে উত্তর' : 'Response within 4–6 business hours'}
          </p>
        </div>

        {/* Office */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-2">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-foreground">
            {isBn ? 'প্রধান কার্যালয়' : 'Headquarters'}
          </h3>
          <p className="text-xs font-bold text-foreground">
            {isBn ? 'মতিঝিল সি/এ, ঢাকা' : 'Motijheel C/A, Dhaka'}
          </p>
          <p className="text-xs text-neutral-400">
            {isBn ? 'ঢাকা ১০০০, বাংলাদেশ' : 'Dhaka 1000, Bangladesh'}
          </p>
        </div>
      </div>

      {/* Quick Self-Service Links */}
      <div className="p-5 sm:p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-neutral-400">
          {isBn ? 'দ্রুত সেলফ-সার্ভিস লিংক' : 'Fast Self-Service Actions'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/track-order"
            className="p-3.5 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/80 hover:bg-neutral-200/80 dark:hover:bg-neutral-800/80 transition-all flex items-center justify-between group border border-neutral-200/60 dark:border-neutral-800"
          >
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-foreground" />
              <span className="text-xs font-bold text-foreground">
                {isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Your Order'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/return-policy"
            className="p-3.5 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/80 hover:bg-neutral-200/80 dark:hover:bg-neutral-800/80 transition-all flex items-center justify-between group border border-neutral-200/60 dark:border-neutral-800"
          >
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-foreground" />
              <span className="text-xs font-bold text-foreground">
                {isBn ? '৭ দিনের রিটার্ন ও রিপ্লেসমেন্ট' : '7-Day Return & Replacement'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/shipping-policy"
            className="p-3.5 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/80 hover:bg-neutral-200/80 dark:hover:bg-neutral-800/80 transition-all flex items-center justify-between group border border-neutral-200/60 dark:border-neutral-800"
          >
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-foreground" />
              <span className="text-xs font-bold text-foreground">
                {isBn ? 'ডেলিভারি চার্জ ও নীতিমালা' : 'Delivery Rates & Policy'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Contact Form & Support Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Support Information (Left 1 Col) */}
        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass space-y-6">
          <div>
            <h3 className="text-base font-black text-foreground">
              {isBn ? 'সরাসরি সহায়তা' : 'Direct Assistance'}
            </h3>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
              {isBn
                ? 'তাৎক্ষণিক কথা বলতে চান? অগ্রাধিকার ভিত্তিতে সেবার জন্য আমাদের হোয়াটসঅ্যাপ প্রতিনিধির সাথে সরাসরি যুক্ত হন।'
                : 'Prefer instant live conversation? Connect with our dedicated representatives via WhatsApp for priority service.'}
            </p>
          </div>

          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3.5 rounded-2xl bg-[#25D366] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{isBn ? 'হোয়াটসঅ্যাপে চ্যাট করুন' : 'Chat on WhatsApp'}</span>
          </a>

          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold text-foreground">
                  {isBn ? 'সাপোর্ট সময়সূচী' : 'Operating Schedule'}
                </p>
                <p className="text-neutral-400">
                  {isBn
                    ? 'শনিবার – বৃহস্পতিবার: সকাল ১০:০০ – রাত ১০:০০'
                    : 'Saturday – Thursday: 10:00 AM – 10:00 PM'}
                </p>
                <p className="text-neutral-400">
                  {isBn ? 'শুক্রবার: দুপুর ২:০০ – রাত ১০:০০' : 'Friday: 2:00 PM – 10:00 PM'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold text-foreground">
                  {isBn ? 'অফিশিয়াল ওয়ারেন্টি সাপোর্ট' : 'Authorized Warranty Support'}
                </p>
                <p className="text-neutral-400">
                  {isBn
                    ? 'সারা বাংলাদেশে অফিশিয়াল ওয়ারেন্টি ও রিপ্লেসমেন্ট সুবিধা।'
                    : 'Full manufacturer replacement support across Bangladesh.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Comprehensive Interactive Contact Form (Right 2 Cols) */}
        <div className="lg:col-span-2 p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 liquid-glass-elevated shadow-xl">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-foreground">
                  {isBn ? 'আপনার বার্তা সফলভাবে পাঠানো হয়েছে' : 'Inquiry Successfully Dispatched'}
                </h3>
                {ticketNumber && (
                  <div className="inline-block px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 font-mono text-xs font-bold text-foreground">
                    {isBn ? 'টিকিট নম্বর:' : 'Ticket Ref:'}{' '}
                    <span className="text-emerald-600 dark:text-emerald-400">{ticketNumber}</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto leading-relaxed">
                {isBn
                  ? `ধন্যবাদ, ${name}। আপনার বার্তাটি আমাদের অফিশিয়াল সাপোর্ট ডেস্কে সংরক্ষিত হয়েছে। আমাদের টিম শীঘ্রই ফোন বা হোয়াটসঅ্যাপে যোগাযোগ করবে।`
                  : `Thank you, ${name}. Your message has been registered in our official admin support desk. Our team will contact you shortly via phone or WhatsApp.`}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                {submittedWhatsappUrl && (
                  <a
                    href={submittedWhatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md hover:opacity-90 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{isBn ? 'হোয়াটসঅ্যাপে কপি পাঠান' : 'Send Copy on WhatsApp'}</span>
                  </a>
                )}
                <button
                  onClick={handleReset}
                  className="px-6 py-2.5 rounded-xl liquid-glass-btn text-xs font-bold text-foreground border border-neutral-200 dark:border-neutral-800"
                >
                  {isBn ? 'আরেকটি বার্তা পাঠান' : 'Send Another Inquiry'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-black text-foreground">
                  {isBn ? 'অফিশিয়াল বার্তা পাঠান' : 'Send an Official Message'}
                </h3>
                <p className="text-xs text-neutral-400">
                  {isBn
                    ? 'নিচের তথ্য ও বার্তা লিখে পাঠান; আমরা সাধারণত কয়েক ঘণ্টার মধ্যেই উত্তর দিই।'
                    : 'Fill in your details and message below; we typically reply within a few hours.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-600 dark:text-neutral-300 block mb-1">
                    {isBn ? 'আপনার পূর্ণ নাম *' : 'Your Full Name *'}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isBn ? 'যেমন: তানভীর আহমেদ' : 'e.g. Tanvir Ahmed'}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-600 dark:text-neutral-300 block mb-1">
                    {isBn ? 'যোগাযোগের মোবাইল নম্বর *' : 'Contact Phone Number *'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={isBn ? 'যেমন: 017XXXXXXXX' : 'e.g. 017XXXXXXXX'}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-600 dark:text-neutral-300 block mb-1">
                    {isBn ? 'ইমেইল ঠিকানা (ঐচ্ছিক)' : 'Email Address (Optional)'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-600 dark:text-neutral-300 block mb-1">
                    {isBn ? 'জিজ্ঞাসার বিষয়' : 'Topic of Inquiry'}
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 text-foreground outline-none focus:border-black dark:focus:border-white transition-colors cursor-pointer"
                  >
                    <option value="Order Inquiry">
                      {isBn ? 'অর্ডার ও ডেলিভারি সংক্রান্ত' : 'Order & Shipment Inquiry'}
                    </option>
                    <option value="Product Availability">
                      {isBn ? 'পণ্যের স্টক ও স্পেসিফিকেশন' : 'Product Stock & Specs'}
                    </option>
                    <option value="Warranty Claim">
                      {isBn ? 'ওয়ারেন্টি বা রিপ্লেসমেন্ট' : 'Warranty or Replacement'}
                    </option>
                    <option value="Payment Issue">
                      {isBn ? 'পেমেন্ট যাচাইকরণ' : 'Payment Verification'}
                    </option>
                    <option value="Corporate Order">
                      {isBn ? 'কর্পোরেট বা পাইকারি অর্ডার' : 'Corporate Bulk Purchase'}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 dark:text-neutral-300 block mb-1">
                  {isBn
                    ? 'অর্ডার রেফারেন্স নম্বর (যদি প্রযোজ্য হয়)'
                    : 'Order Reference Number (If applicable)'}
                </label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. NS-20261125-XXXX"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 dark:text-neutral-300 block mb-1">
                  {isBn ? 'বিস্তারিত বার্তা *' : 'Detailed Message *'}
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder={
                    isBn
                      ? 'আপনার জিজ্ঞাসা, পণ্যের মডেল বা সমস্যার বিস্তারিত লিখুন...'
                      : 'Describe your inquiry, device model, or issue in detail...'
                  }
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 text-foreground outline-none resize-none focus:border-black dark:focus:border-white transition-colors"
                  required
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={sendViaWhatsapp}
                  onChange={(e) => setSendViaWhatsapp(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#25D366] cursor-pointer"
                />
                <span>
                  {isBn
                    ? 'তাৎক্ষণিক উত্তরের জন্য সরাসরি হোয়াটসঅ্যাপেও এই বার্তা পাঠান'
                    : 'Also open WhatsApp to send this message directly for instant reply'}
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-2xl bg-black text-white dark:bg-white dark:text-black text-xs font-black uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isSubmitting
                    ? isBn
                      ? 'পাঠানো হচ্ছে...'
                      : 'Submitting Ticket...'
                    : isBn
                    ? 'সাপোর্ট বার্তা পাঠান'
                    : 'Submit Support Ticket'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
