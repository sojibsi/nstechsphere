'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LandingPage, Order, Product, ProductVariant, Review, WebsiteSettings } from '@/types';
import { formatPrice } from '@/lib/utils';
import { FormattedProductDescription } from '@/components/storefront/FormattedProductDescription';
import { BangladeshLocationSelector } from '@/components/checkout/BangladeshLocationSelector';
import { getYouTubeEmbedUrl } from '@/lib/utils/media';
import {
  CheckCircle2,
  ShieldCheck,
  Truck,
  RotateCcw,
  Star,
  Clock,
  ArrowDown,
  Phone,
  AlertCircle,
  Loader2,
  ShoppingBag,
  Play,
  BadgeCheck,
  PackageCheck,
} from 'lucide-react';

interface LandingPageClientProps {
  landingPage: LandingPage;
  product: Product;
  reviews: Review[];
  settings: WebsiteSettings;
}

export function LandingPageClient({
  landingPage,
  product,
  reviews,
  settings,
}: LandingPageClientProps) {
  const [selectedImage, setSelectedImage] = useState<string>(
    product.images?.[0]?.image_url || '/placeholder.png'
  );
  const [showVideo, setShowVideo] = useState(false);
  const youtubeEmbed = getYouTubeEmbedUrl(product.video_url || '');

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    product.variants?.[0]
  );
  const [quantity, setQuantity] = useState<number>(1);

  // Countdown urgency state
  const [secondsLeft, setSecondsLeft] = useState<number>(
    Math.max(0, (landingPage.countdown_minutes || 0) * 60)
  );

  // Order form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [thana, setThana] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'inside_dhaka' | 'outside_dhaka'>('inside_dhaka');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const formLoadedAtRef = useRef<number>(Date.now());
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [isOrderSectionVisible, setIsOrderSectionVisible] = useState(false);
  const [hasTrackedCheckoutStart, setHasTrackedCheckoutStart] = useState(false);

  const orderFormRef = useRef<HTMLElement | null>(null);

  const unitPrice = useMemo(() => {
    if (selectedVariant) return selectedVariant.price;
    if (landingPage.offer_price && landingPage.offer_price > 0) return landingPage.offer_price;
    return product.sale_price ?? product.regular_price;
  }, [selectedVariant, landingPage.offer_price, product.sale_price, product.regular_price]);

  const regularPrice = useMemo(() => {
    if (selectedVariant) return selectedVariant.price;
    if (landingPage.regular_price_override && landingPage.regular_price_override > 0) {
      return landingPage.regular_price_override;
    }
    return product.regular_price;
  }, [selectedVariant, landingPage.regular_price_override, product.regular_price]);

  const hasDiscount = regularPrice > unitPrice && unitPrice > 0;
  const savedAmount = hasDiscount ? regularPrice - unitPrice : 0;
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - unitPrice) / regularPrice) * 100)
    : 0;

  const isFreeDelivery = Boolean(landingPage.free_delivery || product.free_delivery);
  const shippingFee = isFreeDelivery
    ? 0
    : deliveryZone === 'inside_dhaka'
    ? settings.shipping.inside_dhaka_fee
    : settings.shipping.outside_dhaka_fee;

  const subtotal = unitPrice * quantity;
  const grandTotal = subtotal + shippingFee;

  // Track landing page view & Meta Pixel ViewContent once on mount
  useEffect(() => {
    fetch(`/api/landing-pages/${landingPage.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'view' }),
    }).catch(() => {});

    try {
      const fbq = (window as any).fbq;
      if (typeof fbq === 'function') {
        fbq('track', 'ViewContent', {
          content_ids: [product.sku || product.id],
          content_name: product.name,
          content_type: 'product',
          value: unitPrice,
          currency: 'BDT',
        });
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landingPage.id]);

  // Countdown tick
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [secondsLeft > 0]);

  // Hide mobile sticky CTA bar when user reaches the order form
  useEffect(() => {
    const el = orderFormRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsOrderSectionVisible(entry.isIntersecting),
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const formatTimer = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const scrollToOrderForm = () => {
    orderFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    trackInitiateCheckout();
  };

  const trackInitiateCheckout = () => {
    if (hasTrackedCheckoutStart) return;
    setHasTrackedCheckoutStart(true);
    try {
      const fbq = (window as any).fbq;
      if (typeof fbq === 'function') {
        fbq('track', 'InitiateCheckout', {
          content_ids: [product.sku || product.id],
          content_name: product.name,
          num_items: quantity,
          value: grandTotal,
          currency: 'BDT',
        });
      }
    } catch {}
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage('অনুগ্রহ করে আপনার সম্পূর্ণ নাম লিখুন।');
      return;
    }
    if (!phone.trim() || phone.replace(/[^0-9]/g, '').length < 10) {
      setErrorMessage('অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।');
      return;
    }
    if (!division || !district || !thana) {
      setErrorMessage('অনুগ্রহ করে আপনার বিভাগ, জেলা এবং থানা/উপজেলা সিলেক্ট করুন।');
      return;
    }
    if (!fullAddress.trim() || fullAddress.trim().length < 5) {
      setErrorMessage('অনুগ্রহ করে বাসা/রোড/এলাকার সম্পূর্ণ ঠিকানা লিখুন।');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: fullName.trim(),
          customer_phone: phone.trim(),
          division,
          district,
          area: thana,
          full_address: fullAddress.trim(),
          order_notes: orderNotes.trim() || `Ad Landing Page: /p/${landingPage.slug}`,
          payment_method: 'cod',
          delivery_zone: deliveryZone,
          landing_page_id: landingPage.id,
          website_url: honeypot,
          form_loaded_at: formLoadedAtRef.current,
          items: [
            {
              productId: product.id,
              variantId: selectedVariant?.id,
              quantity,
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.order_number) {
        setErrorMessage(data.error || 'অর্ডার কনফার্ম করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
        return;
      }

      // Track Meta Pixel Purchase conversion!
      try {
        const fbq = (window as any).fbq;
        if (typeof fbq === 'function') {
          fbq('track', 'Purchase', {
            content_ids: [product.sku || product.id],
            content_name: product.name,
            content_type: 'product',
            num_items: quantity,
            value: data.grand_total || grandTotal,
            currency: 'BDT',
          });
        }
      } catch {}

      setConfirmedOrder(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMessage('নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setIsSubmitting(false);
    }
  };

  const brandPhone = settings.general.phone || '01642603236';
  const brandName = settings.general.brand_name || 'NS TechSphere';
  const rawWhatsapp = settings.general.whatsapp || brandPhone;
  let cleanWhatsapp = rawWhatsapp.replace(/[^0-9]/g, '');
  if (cleanWhatsapp.startsWith('01') && cleanWhatsapp.length === 11) {
    cleanWhatsapp = `88${cleanWhatsapp}`;
  } else if (!cleanWhatsapp.startsWith('880') && cleanWhatsapp.startsWith('1')) {
    cleanWhatsapp = `880${cleanWhatsapp}`;
  }
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `আসসালামু আলাইকুম ${brandName}, আমি "${product.name_bn || product.name}" (${formatPrice(unitPrice)}) সম্পর্কে জানতে / অর্ডার করতে চাচ্ছি।`
  )}`;

  const stripEmDash = (text: string) =>
    String(text || '')
      .replace(/\s*—\s*/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();

  const cleanHeadline = stripEmDash(landingPage.headline);
  const cleanSubheadline = stripEmDash(landingPage.subheadline);
  const cleanCtaText = stripEmDash(landingPage.cta_text || 'অর্ডার করুন (ক্যাশ অন ডেলিভারি)');

  const deliveryBannerHeadline = isFreeDelivery
    ? stripEmDash(landingPage.delivery_banner_text || 'সারা বাংলাদেশে হোম ডেলিভারি সম্পূর্ণ ফ্রি!')
    : `সারা বাংলাদেশে দ্রুত হোম ডেলিভারি মাত্র ৳${settings.shipping.inside_dhaka_fee} থেকে!`;

  const WhatsAppIconSvg = ({ className = 'w-6 h-6' }: { className?: string }) => (
    <svg
      viewBox="0 0 24 24"
      className={`${className} fill-current text-white transition-transform duration-200 group-hover:scale-105`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
  );

  // =========================================================================
  // IN-PAGE ORDER CONFIRMATION RECEIPT (Zero external navigation!)
  // =========================================================================
  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-[#F6F6F7] dark:bg-black text-neutral-950 dark:text-white flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-[28px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 shadow-xl text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600">
            <PackageCheck className="w-9 h-9" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-black">
              অর্ডার সফলভাবে গৃহীত হয়েছে!
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              ধন্যবাদ, {confirmedOrder.customer_name}!
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500">
              আমাদের প্রতিনিধি খুব দ্রুত আপনার নম্বরে ({confirmedOrder.customer_phone}) কল করে অর্ডারটি কনফার্ম করবেন।
            </p>
          </div>

          <div className="rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-4 text-left space-y-2.5 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">অর্ডার নম্বর:</span>
              <span className="font-mono font-black">{confirmedOrder.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">প্রোডাক্ট:</span>
              <span className="font-bold text-right">{product.name_bn || product.name} × {quantity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">ডেলিভারি ঠিকানা:</span>
              <span className="font-semibold text-right">
                {confirmedOrder.full_address}, {confirmedOrder.area}, {confirmedOrder.district}, {confirmedOrder.division}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">ডেলিভারি চার্জ:</span>
              <span className="font-bold text-emerald-600">
                {confirmedOrder.shipping_charge === 0
                  ? 'সম্পূর্ণ ফ্রি (৳০)'
                  : formatPrice(confirmedOrder.shipping_charge)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-neutral-200 dark:border-neutral-800 text-base font-black">
              <span>সর্বমোট পরিশোধযোগ্য (COD):</span>
              <span>{formatPrice(confirmedOrder.grand_total)}</span>
            </div>
          </div>

          <a
            href={`tel:${brandPhone}`}
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-black text-white dark:bg-white dark:text-black text-xs sm:text-sm font-black"
          >
            <Phone className="w-4 h-4" />
            <span>যেকোনো প্রয়োজনে কল করুন: {brandPhone}</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F7] dark:bg-black text-neutral-950 dark:text-white pb-24 sm:pb-12 selection:bg-black selection:text-white">
      {/* =====================================================================
          1. TOP HIGH-IMPACT FREE DELIVERY BAR (ZERO MENU / ZERO SEARCH / ZERO LINKS)
             Mobile view: ONLY BIG BOLD Free Delivery text (no extra clutter!)
             PC view: Free Delivery text + urgency countdown pill
      ====================================================================== */}
      <div className="sticky top-0 z-40 bg-black text-white dark:bg-white dark:text-black border-b border-white/10 shadow-md">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-center sm:justify-between gap-3">
          {/* Mobile: ONLY BIG BOLD Free Delivery Headline */}
          <div className="flex items-center justify-center gap-2 text-center">
            <Truck className="w-5 h-5 sm:w-4 sm:h-4 shrink-0 text-emerald-400 dark:text-emerald-600" />
            <span className="text-[16px] sm:text-sm font-black tracking-tight leading-snug">
              {deliveryBannerHeadline}
            </span>
          </div>

          {/* Desktop-only Urgency Timer & Direct Order Shortcut */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            {secondsLeft > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 dark:bg-black/10 text-xs font-mono font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>অফার শেষ হতে: {formatTimer(secondsLeft)}</span>
              </span>
            )}
            <button
              type="button"
              onClick={scrollToOrderForm}
              className="px-4 py-1.5 rounded-full bg-[#B91C1C] text-white text-xs font-black hover:bg-red-700 transition-colors"
            >
              এখনই অর্ডার করুন
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-3 sm:px-6 pt-4 sm:pt-7 space-y-6 sm:space-y-9">
        {/* =====================================================================
            2. HERO CONVERSION CARD (Product Gallery + Offer Price + Big CTA)
        ====================================================================== */}
        <section className="rounded-[26px] sm:rounded-[34px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-4 sm:p-7 lg:p-9 shadow-[0_12px_36px_rgba(0,0,0,0.06)]">
          {/* Mobile-Hidden Offer Badge (Desktop shows clean top badge) */}
          <div className="hidden sm:flex items-center justify-between flex-wrap gap-2 mb-5 pb-4 border-b border-neutral-100 dark:border-neutral-900">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-black">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>{landingPage.offer_badge}</span>
            </span>
            <span className="text-xs font-bold text-neutral-500">
              {settings.general.brand_name || 'NS TechSphere'} • ১০০% অরিজিনাল প্রোডাক্ট
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-start">
            {/* Left: Product Image Gallery */}
            <div className="lg:col-span-6 space-y-3">
              <div className="relative aspect-square w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                {showVideo && product.video_url ? (
                  youtubeEmbed ? (
                    <iframe
                      src={youtubeEmbed}
                      title={product.name}
                      className="w-full h-full bg-black"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={product.video_url}
                      controls
                      autoPlay
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  )
                ) : (
                  <img
                    src={selectedImage}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                )}

                {!showVideo && hasDiscount && (
                  <span className="absolute top-3 left-3 px-3.5 py-1.5 rounded-full bg-[#B91C1C] text-white text-xs font-black shadow-lg">
                    {discountPercent}% ছাড় • ৳{savedAmount.toLocaleString()} সাশ্রয়!
                  </span>
                )}
              </div>

              {/* Thumbnails */}
              {(product.images.length > 1 || product.video_url) && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {product.images.map((img, i) => (
                    <button
                      key={img.id || i}
                      type="button"
                      onClick={() => {
                        setShowVideo(false);
                        setSelectedImage(img.image_url);
                      }}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                        !showVideo && selectedImage === img.image_url
                          ? 'border-black dark:border-white scale-[1.02]'
                          : 'border-neutral-200 dark:border-neutral-800 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                  {product.video_url && (
                    <button
                      type="button"
                      onClick={() => setShowVideo(true)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 shrink-0 flex flex-col items-center justify-center gap-1 bg-black text-white text-[10px] font-bold ${
                        showVideo ? 'border-[#B91C1C]' : 'border-neutral-700'
                      }`}
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>ভিডিও</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Right: Offer Details + Price + Direct Scroll CTA */}
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight leading-tight text-foreground">
                  {cleanHeadline}
                </h1>
                <p className="hidden sm:block text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {cleanSubheadline}
                </p>
              </div>

              {/* Offer Price Box */}
              <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-2">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-black text-foreground">
                    {formatPrice(unitPrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-lg sm:text-xl font-bold text-neutral-400 line-through">
                      {formatPrice(regularPrice)}
                    </span>
                  )}
                  {hasDiscount && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#B91C1C] text-white text-xs font-black">
                      ৳{savedAmount.toLocaleString()} ছাড়
                    </span>
                  )}
                </div>

                {isFreeDelivery && (
                  <div className="inline-flex items-center gap-1.5 text-sm sm:text-xs font-black text-emerald-700 dark:text-emerald-400">
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>{deliveryBannerHeadline}</span>
                  </div>
                )}
              </div>

              {/* Variants if available */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                    ভ্যারিয়েন্ট নির্বাচন করুন:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => {
                      const active = selectedVariant?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariant(v)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                            active
                              ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white'
                              : 'bg-white dark:bg-neutral-900 border-neutral-300 dark:border-neutral-700 text-foreground hover:border-black'
                          }`}
                        >
                          {v.name} ({formatPrice(v.price)})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Highlights Bullet List */}
              {landingPage.highlights && landingPage.highlights.length > 0 && (
                <ul className="space-y-2">
                  {landingPage.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Primary CTA Button + Glowing WhatsApp Button on Right Side */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={scrollToOrderForm}
                    className="flex-1 py-4 px-5 sm:px-6 rounded-2xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-base sm:text-lg font-black shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-5 h-5 shrink-0" />
                    <span className="truncate">{cleanCtaText}</span>
                    <ArrowDown className="w-4 h-4 animate-bounce shrink-0" />
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`হোয়াটসঅ্যাপে চ্যাট করুন (${rawWhatsapp})`}
                    title={`হোয়াটসঅ্যাপে চ্যাট করুন (${rawWhatsapp})`}
                    className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-xl hover:scale-110 active:scale-95 transition-transform whatsapp-glow group shrink-0 focus:outline-none"
                  >
                    <WhatsAppIconSvg className="w-7 h-7 sm:w-8 sm:h-8" />
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px] font-bold text-neutral-600 dark:text-neutral-400">
                  <div className="p-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 flex flex-col items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-foreground" />
                    <span>১০০% অরিজিনাল</span>
                  </div>
                  <div className="p-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 flex flex-col items-center gap-1">
                    <Truck className="w-4 h-4 text-foreground" />
                    <span>ক্যাশ অন ডেলিভারি</span>
                  </div>
                  <div className="p-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 flex flex-col items-center gap-1">
                    <RotateCcw className="w-4 h-4 text-foreground" />
                    <span>৭ দিন রিপ্লেসমেন্ট</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            3. SIMPLE 3-STEP ORDER PROCESS STRIP
        ====================================================================== */}
        <section className="rounded-[24px] bg-black text-white dark:bg-neutral-950 dark:border dark:border-neutral-800 p-5 sm:p-7">
          <h2 className="text-center text-base sm:text-lg font-black mb-4">
            মাত্র ৩টি সহজ ধাপে অর্ডার করুন
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-center">
            {[
              { step: '১', title: 'প্রোডাক্ট ও পরিমাণ সিলেক্ট', desc: 'পছন্দের ভ্যারিয়েন্ট ও পরিমাণ বেছে নিন' },
              { step: '২', title: 'নাম, মোবাইল ও ঠিকানা দিন', desc: 'বিভাগ, জেলা ও থানা সিলেক্ট করে অর্ডার চাপুন' },
              { step: '৩', title: 'হাতে পেয়ে টাকা পরিশোধ', desc: 'এক টাকাও অগ্রিম ছাড়া প্রোডাক্ট দেখে টাকা দিন' },
            ].map((s) => (
              <div
                key={s.step}
                className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-1"
              >
                <div className="w-8 h-8 mx-auto rounded-full bg-white text-black font-black text-sm flex items-center justify-center mb-1.5">
                  {s.step}
                </div>
                <div className="text-sm font-extrabold">{s.title}</div>
                <div className="text-xs text-neutral-300">{s.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* =====================================================================
            4. DETAILED PRODUCT DESCRIPTION, SPECIFICATIONS & EXTRA IMAGES
        ====================================================================== */}
        <section className="rounded-[26px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-5 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-neutral-200 dark:border-neutral-800">
            <h2 className="text-lg sm:text-xl font-black text-foreground">
              প্রোডাক্টের বিস্তারিত তথ্য
            </h2>
            <button
              type="button"
              onClick={scrollToOrderForm}
              className="px-4 py-2 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-black hover:bg-[#B91C1C] transition-colors"
            >
              অর্ডার ফর্মে যান ↓
            </button>
          </div>

          <FormattedProductDescription
            text={product.full_description_bn || product.full_description}
          />

          {product.specifications && product.specifications.length > 0 && (
            <div className="pt-2 space-y-3">
              <h3 className="text-base font-black text-foreground">স্পেসিফিকেশন</h3>
              <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden divide-y divide-neutral-200 dark:divide-neutral-800 text-xs sm:text-sm">
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="grid grid-cols-12 bg-white dark:bg-neutral-950">
                    <div className="col-span-5 sm:col-span-4 px-4 py-2.5 bg-neutral-50 dark:bg-neutral-900/60 font-bold text-neutral-700 dark:text-neutral-300">
                      {spec.key}
                    </div>
                    <div className="col-span-7 sm:col-span-8 px-4 py-2.5 text-foreground">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Extra Product Visual Gallery */}
          {product.images.length > 1 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {product.images.map((img, i) => (
                <div
                  key={img.id || i}
                  className="aspect-square rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                >
                  <img
                    src={img.image_url}
                    alt={`${product.name} ${i + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* =====================================================================
            5. CUSTOMER REVIEWS SOCIAL PROOF (If available)
        ====================================================================== */}
        {reviews.length > 0 && (
          <section className="rounded-[26px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-5 sm:p-8 space-y-4">
            <h2 className="text-lg sm:text-xl font-black text-foreground">
              কাস্টমার রিভিউ ({reviews.length}টি)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {reviews.slice(0, 4).map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-xs sm:text-sm text-foreground">
                      {rev.customer_name}
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < rev.rating ? 'fill-current' : 'text-neutral-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* =====================================================================
            6. EMBEDDED 1-STEP DIRECT ORDER FORM (#order-form)
        ====================================================================== */}
        <section
          id="order-form"
          ref={orderFormRef}
          className="scroll-mt-16 rounded-[28px] bg-white dark:bg-neutral-950 border-2 border-black dark:border-white p-5 sm:p-8 shadow-xl space-y-6"
        >
          <div className="text-center space-y-1 pb-4 border-b border-neutral-200 dark:border-neutral-800">
            <span className="inline-block px-3 py-1 rounded-full bg-black text-white dark:bg-white dark:text-black text-[11px] font-black">
              ১০০% নিরাপদ ক্যাশ অন ডেলিভারি অর্ডার
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-foreground pt-1">
              অর্ডার করতে নিচের ফর্মটি পূরণ করুন
            </h2>
            {isFreeDelivery && (
              <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                {deliveryBannerHeadline}
              </p>
            )}
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmitOrder} onFocus={trackInitiateCheckout} className="space-y-5">
            {/* Invisible Anti-Bot Honeypot Trap */}
            <input
              type="text"
              name="website_url"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="sr-only absolute -left-[9999px] opacity-0 pointer-events-none"
            />
            {/* Selected Product & Quantity Selector */}
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={product.images?.[0]?.image_url || '/placeholder.png'}
                  alt={product.name}
                  className="w-14 h-14 rounded-xl object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-black text-foreground truncate">
                    {product.name_bn || product.name}
                  </div>
                  {selectedVariant && (
                    <div className="text-xs text-neutral-500">ভ্যারিয়েন্ট: {selectedVariant.name}</div>
                  )}
                  <div className="text-sm font-black text-foreground mt-0.5">
                    {formatPrice(unitPrice)}
                    {hasDiscount && (
                      <span className="text-xs line-through text-neutral-400 ml-1.5 font-normal">
                        {formatPrice(regularPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-neutral-500">পরিমাণ:</span>
                <div className="flex items-center border border-neutral-300 dark:border-neutral-700 rounded-xl bg-white dark:bg-neutral-950 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 font-black text-base hover:bg-neutral-100 dark:hover:bg-neutral-900"
                  >
                    −
                  </button>
                  <span className="w-9 text-center text-sm font-black">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-9 h-9 font-black text-base hover:bg-neutral-100 dark:hover:bg-neutral-900"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400 block mb-1.5">
                  আপনার সম্পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="যেমন: মো: রাকিবুল ইসলাম"
                  className="w-full h-11 px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400 block mb-1.5">
                  মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full h-11 px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>
            </div>

            {/* Searchable Bangladesh Division -> District -> Thana Selector */}
            <BangladeshLocationSelector
              division={division}
              district={district}
              thana={thana}
              onDivisionChange={setDivision}
              onDistrictChange={setDistrict}
              onThanaChange={setThana}
              onDeliveryZoneAutoDetect={setDeliveryZone}
              isBn={true}
            />

            {/* Full Street Address */}
            <div>
              <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400 block mb-1.5">
                সম্পূর্ণ ঠিকানা (বাসা, রোড, এলাকা) *
              </label>
              <textarea
                rows={2}
                required
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="যেমন: বাসা-১২, রোড-০৫, মিরপুর ১০ / গ্রাম ও বাজারের নাম..."
                className="w-full p-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-sm text-foreground outline-none focus:border-black dark:focus:border-white resize-none"
              />
            </div>

            {/* Optional Note */}
            <div>
              <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400 block mb-1.5">
                বিশেষ কোনো নির্দেশনা (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="যেমন: বিকাল ৫টার পর ডেলিভারি দিলে ভালো হয়..."
                className="w-full h-10 px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs sm:text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
              />
            </div>

            {/* Price Summary Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500">প্রোডাক্ট মূল্য ({quantity}টি):</span>
                <span className="font-bold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">ডেলিভারি চার্জ:</span>
                <span className={`font-black ${isFreeDelivery ? 'text-emerald-600' : ''}`}>
                  {isFreeDelivery ? 'সম্পূর্ণ ফ্রি (৳০)' : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-neutral-200 dark:border-neutral-800 text-base sm:text-lg font-black">
                <span>সর্বমোট (ক্যাশ অন ডেলিভারি):</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {/* Submit Order CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 rounded-2xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-base sm:text-lg font-black shadow-xl active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>অর্ডার কনফার্ম হচ্ছে...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>অর্ডার কনফার্ম করুন ({formatPrice(grandTotal)})</span>
                </>
              )}
            </button>

            <div className="text-center text-xs text-neutral-500 flex items-center justify-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              <span>অর্ডার করতে কোনো সমস্যা হলে কল করুন:</span>
              <a href={`tel:${brandPhone}`} className="font-black text-foreground underline">
                {brandPhone}
              </a>
            </div>
          </form>
        </section>

        {/* Minimal Copyright (Zero navigation links!) */}
        <footer className="text-center text-[11px] text-neutral-400 pt-2 pb-4">
          © {new Date().getFullYear()} {settings.general.brand_name || 'NS TechSphere'} • সর্বস্বত্ব সংরক্ষিত
        </footer>
      </div>

      {/* =====================================================================
          7. MOBILE STICKY BOTTOM CTA BAR (With Glowing WhatsApp on Right of Order Now!)
      ====================================================================== */}
      {!isOrderSectionVisible && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-xl border-t border-neutral-200 dark:border-neutral-800 px-3 py-2.5 shadow-[0_-10px_30px_rgba(0,0,0,0.12)]">
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-emerald-600 truncate">
                {isFreeDelivery ? 'ডেলিভারি সম্পূর্ণ ফ্রি!' : 'ক্যাশ অন ডেলিভারি'}
              </div>
              <div className="text-lg font-black text-foreground leading-none">
                {formatPrice(unitPrice)}
                {hasDiscount && (
                  <span className="text-xs line-through text-neutral-400 ml-1.5 font-normal">
                    {formatPrice(regularPrice)}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={scrollToOrderForm}
                className="px-5 py-3 rounded-xl bg-black text-white dark:bg-white dark:text-black text-sm font-black shadow-md active:scale-95 transition-transform shrink-0"
              >
                অর্ডার করুন
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`হোয়াটসঅ্যাপে চ্যাট করুন (${rawWhatsapp})`}
                title={`হোয়াটসঅ্যাপে চ্যাট করুন (${rawWhatsapp})`}
                className="flex items-center justify-center w-11 h-11 rounded-full bg-[#25D366] text-white shadow-xl hover:scale-110 active:scale-95 transition-transform whatsapp-glow group shrink-0 focus:outline-none"
              >
                <WhatsAppIconSvg className="w-7 h-7" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          8. FLOATING GLOWING WHATSAPP BUTTON (Always visible on PC & on Mobile when Order Form is open)
      ====================================================================== */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`হোয়াটসঅ্যাপে চ্যাট করুন (${rawWhatsapp})`}
        title={`হোয়াটসঅ্যাপে চ্যাট করুন (${rawWhatsapp})`}
        className={`${
          isOrderSectionVisible ? 'flex' : 'hidden sm:flex'
        } fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-40 items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#25D366] text-white shadow-xl hover:scale-110 active:scale-95 transition-transform whatsapp-glow group focus:outline-none`}
      >
        <WhatsAppIconSvg className="w-7 h-7 sm:w-8 sm:h-8" />
      </a>
    </div>
  );
}
