'use client';

import React, { useState, useEffect } from 'react';
import { Product, ProductVariant, Review } from '@/types';
import { useApp } from '@/lib/context/app-context';
import { formatPrice } from '@/lib/utils';
import {
  ShoppingBag,
  Heart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Star,
  Check,
  Share2,
  Clock,
  Lock,
  Box,
  BadgeCheck,
  Play,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from '@/components/storefront/ProductCard';
import { FormattedProductDescription } from '@/components/storefront/FormattedProductDescription';
import { ProductReviewsSection } from '@/components/storefront/ProductReviewsSection';
import { getYouTubeEmbedUrl } from '@/lib/utils/media';

interface Props {
  product: Product;
  relatedProducts: Product[];
  initialReviews: Review[];
}

export function ProductDetailsClient({
  product,
  relatedProducts,
  initialReviews,
}: Props) {
  const { language, settings, addToCart, wishlist, toggleWishlist, t, showToast } = useApp();
  const isBn = language === 'bn';
  const router = useRouter();

  const [selectedImage, setSelectedImage] = useState<string>(
    product.images[0]?.image_url || '/placeholder.png'
  );
  const [showVideo, setShowVideo] = useState<boolean>(false);
  const youtubeEmbed = getYouTubeEmbedUrl(product.video_url || '');
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    product.variants[0]
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [showStickyBar, setShowStickyBar] = useState(false);

  // PC-only Related Products 2-at-a-time animated slideshow state
  const [relatedSlideIndex, setRelatedSlideIndex] = useState(0);
  const [isRelatedSliderPaused, setIsRelatedSliderPaused] = useState(false);

  const desktopRelatedSlides: Product[][] = [];
  if (relatedProducts.length > 0) {
    for (let i = 0; i < relatedProducts.length; i += 2) {
      const pair = relatedProducts.slice(i, i + 2);
      if (pair.length === 1 && relatedProducts.length > 1) {
        pair.push(relatedProducts[0]);
      }
      desktopRelatedSlides.push(pair);
    }
  }
  const totalDesktopRelatedSlides = desktopRelatedSlides.length;

  useEffect(() => {
    if (totalDesktopRelatedSlides <= 1 || isRelatedSliderPaused) return;
    const interval = setInterval(() => {
      setRelatedSlideIndex((prev) => (prev + 1) % totalDesktopRelatedSlides);
    }, 3800);
    return () => clearInterval(interval);
  }, [totalDesktopRelatedSlides, isRelatedSliderPaused]);

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>(initialReviews);

  const isWishlisted = wishlist.includes(product.id);
  const displayName = language === 'bn' ? product.name_bn || product.name : product.name;
  const displayDescription =
    language === 'bn' ? product.full_description_bn || product.full_description : product.full_description;

  const currentPrice = selectedVariant
    ? selectedVariant.price
    : product.sale_price ?? product.regular_price;
  const isPriceTBA = currentPrice <= 0;
  const currentSku = selectedVariant ? selectedVariant.sku : product.sku;
  const currentStock = selectedVariant ? selectedVariant.stock : product.stock_quantity;
  const isPurchaseDisabled = currentStock <= 0 || isPriceTBA;
  const hasDiscount =
    !selectedVariant &&
    !isPriceTBA &&
    Boolean(product.sale_price && product.sale_price > 0 && product.sale_price < product.regular_price);
  const discountPercent = hasDiscount
    ? Math.round(((product.regular_price - product.sale_price!) / product.regular_price) * 100)
    : 0;

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyBar(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleBuyNow = () => {
    addToCart(product, quantity, selectedVariant);
    router.push('/checkout');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} at NS TechSphere`,
          url: window.location.href,
        });
      } catch {}
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast(
        isBn ? 'প্রোডাক্টের লিংক কপি করা হয়েছে!' : 'Product link copied to clipboard!',
        'info'
      );
    }
  };

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-2 pb-8 space-y-8 sm:space-y-12">
      {/* Product Top Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 lg:gap-12 rounded-[26px] lg:rounded-[34px] bg-white dark:bg-[#101818] border border-slate-200/80 dark:border-neutral-800 p-4 sm:p-7 lg:p-9 shadow-[0_6px_28px_rgba(15,23,42,0.04)]">
        {/* Gallery */}
        <div className="space-y-3 sm:space-y-4">
          <div className="relative aspect-square w-full rounded-2xl sm:rounded-[26px] border border-slate-200/80 dark:border-neutral-800 bg-[#F4F5F6] dark:bg-[#0b1111] overflow-hidden shadow-xs group">
            {showVideo && product.video_url ? (
              youtubeEmbed ? (
                <iframe
                  src={youtubeEmbed}
                  title={`${product.name} Video`}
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
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            )}
            {!showVideo && hasDiscount && (
              <span className="absolute top-3 left-3 sm:top-4 sm:left-4 px-3 py-1 sm:px-3.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-[11px] sm:text-xs font-black tracking-wider uppercase shadow-md">
                {isBn ? `${discountPercent}% ছাড়` : `Save ${discountPercent}%`}
              </span>
            )}
            {!showVideo && (
              <button
                onClick={handleShare}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 sm:p-2.5 rounded-full bg-white/95 dark:bg-neutral-900/90 border border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-neutral-300 hover:text-[#B91C1C] hover:border-[#B91C1C] transition-all shadow-sm"
                title={isBn ? 'শেয়ার করুন' : 'Share Device'}
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Thumbnails (Multi-Image + Video Switcher) */}
          {(product.images.length > 1 || Boolean(product.video_url)) && (
            <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 no-scrollbar">
              {product.images.map((img) => (
                <button
                  key={img.id}
                  onClick={() => {
                    setShowVideo(false);
                    setSelectedImage(img.image_url);
                  }}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                    !showVideo && selectedImage === img.image_url
                      ? 'border-black dark:border-white shadow-md ring-2 ring-black/15 dark:ring-white/20'
                      : 'border-neutral-200 dark:border-neutral-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}

              {product.video_url && (
                <button
                  onClick={() => setShowVideo(true)}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl overflow-hidden border-2 transition-all shrink-0 bg-[#002620] text-white flex flex-col items-center justify-center gap-1 ${
                    showVideo
                      ? 'border-[#e55a40] shadow-md ring-2 ring-[#e55a40]/25'
                      : 'border-slate-200 dark:border-neutral-800 opacity-85 hover:opacity-100'
                  }`}
                  title="Watch Product Video"
                >
                  <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Play className="w-3.5 h-3.5 fill-white text-white ml-0.5" />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wider">
                    {isBn ? 'ভিডিও' : 'Video'}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Details & Actions */}
        <div className="flex flex-col space-y-5">
          {/* Title + Compact Info Pill Strip (Price, Regular Price, Status, Product Code, Brand) */}
          <div>
            <h1 className="text-2xl sm:text-[28px] lg:text-[32px] font-bold text-black dark:text-white tracking-tight leading-snug">
              {displayName}
            </h1>

            {/* Iconic Rounded Info Pills Row */}
            <div className="flex flex-wrap items-center gap-2 mt-3.5">
              {/* Price Pill */}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F8] dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 px-3.5 py-1.5 text-[12.5px] sm:text-[13.5px] leading-snug">
                <span className="text-neutral-500 dark:text-neutral-400 font-medium">
                  {isBn ? 'মূল্য:' : 'Price:'}
                </span>
                {isPriceTBA ? (
                  <strong className="font-bold text-black dark:text-white">
                    {isBn ? 'শীঘ্রই ঘোষণা হবে' : 'To be announced'}
                  </strong>
                ) : (
                  <>
                    <strong className="font-bold text-black dark:text-white">
                      {formatPrice(currentPrice, settings.general.currency_symbol)}
                    </strong>
                    {hasDiscount && (
                      <span className="line-through text-neutral-400 dark:text-neutral-500 font-medium">
                        {formatPrice(product.regular_price, settings.general.currency_symbol)}
                      </span>
                    )}
                  </>
                )}
              </span>

              {/* Regular Price Pill (Shown for priced in-stock items) */}
              {!isPriceTBA && currentStock > 0 && product.regular_price > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F8] dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 px-3.5 py-1.5 text-[12.5px] sm:text-[13.5px] leading-snug">
                  <span className="text-neutral-500 dark:text-neutral-400 font-medium">
                    {isBn ? 'রেগুলার মূল্য:' : 'Regular Price:'}
                  </span>
                  <strong className="font-bold text-black dark:text-white">
                    {formatPrice(product.regular_price, settings.general.currency_symbol)}
                  </strong>
                </span>
              )}

              {/* Status Pill */}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F8] dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 px-3.5 py-1.5 text-[12.5px] sm:text-[13.5px] leading-snug">
                <span className="text-neutral-500 dark:text-neutral-400 font-medium">
                  {isBn ? 'স্ট্যাটাস:' : 'Status:'}
                </span>
                <strong
                  className={`font-bold ${
                    currentStock > 0
                      ? 'text-black dark:text-white'
                      : 'text-[#B91C1C] dark:text-[#F87171]'
                  }`}
                >
                  {currentStock > 0
                    ? isBn
                      ? 'স্টকে আছে'
                      : 'In Stock'
                    : isBn
                    ? 'স্টক শেষ'
                    : 'Out Of Stock'}
                </strong>
              </span>

              {/* Product Code Pill */}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F8] dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 px-3.5 py-1.5 text-[12.5px] sm:text-[13.5px] leading-snug">
                <span className="text-neutral-500 dark:text-neutral-400 font-medium">
                  {isBn ? 'প্রোডাক্ট কোড:' : 'Product Code:'}
                </span>
                <strong className="font-bold text-black dark:text-white">{currentSku}</strong>
              </span>

              {/* Brand Pill */}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F8] dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 px-3.5 py-1.5 text-[12.5px] sm:text-[13.5px] leading-snug">
                <span className="text-neutral-500 dark:text-neutral-400 font-medium">
                  {isBn ? 'ব্র্যান্ড:' : 'Brand:'}
                </span>
                {product.brand?.slug ? (
                  <Link
                    href={`/products?brand=${product.brand.slug}`}
                    className="font-bold text-black dark:text-white hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors"
                  >
                    {product.brand.name}
                  </Link>
                ) : (
                  <strong className="font-bold text-black dark:text-white">
                    {product.brand?.name || 'NS TechSphere'}
                  </strong>
                )}
              </span>
            </div>

            {/* Compact Ratings, Authenticity & Dispatch Row */}
            <div className="mt-4 pt-3.5 border-t border-neutral-200/80 dark:border-neutral-800 space-y-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <div className="flex items-center gap-1 text-xs font-semibold text-foreground">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current text-foreground" />
                    ))}
                  </div>
                  <span>
                    {isBn
                      ? `(${reviews.length}টি কাস্টমার রিভিউ)`
                      : `(${reviews.length} customer reviews)`}
                  </span>
                </div>
                <span className="text-neutral-300 dark:text-neutral-700">•</span>
                <span className="inline-flex items-center gap-1 text-xs text-neutral-600 dark:text-neutral-400 font-medium">
                  <BadgeCheck className="w-3.5 h-3.5 text-black dark:text-white shrink-0" />
                  <span>{isBn ? '১০০% অরিজিনাল ইনটেক বক্স' : '100% Genuine Sealed Unit'}</span>
                </span>
                {hasDiscount && (
                  <span className="px-2.5 py-0.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-[11px] font-extrabold">
                    {isBn ? `${discountPercent}% ছাড়` : `${discountPercent}% OFF`}
                  </span>
                )}
              </div>

              {!isPurchaseDisabled && (
                <div className="hidden sm:flex text-xs text-neutral-600 dark:text-neutral-400 items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-black dark:text-white shrink-0" />
                  <span>
                    {isBn ? (
                      <>
                        আগামী <strong className="text-black dark:text-white">৩ ঘণ্টার</strong> মধ্যে অর্ডার করলে ঢাকার ভেতরে একই দিনে ডিসপ্যাচ
                      </>
                    ) : (
                      <>
                        Order within <strong className="text-black dark:text-white">3 hours</strong> for same-day dispatch inside Dhaka
                      </>
                    )}
                  </span>
                </div>
              )}

              {/* Mobile View Bold Free Delivery Highlight (Clean, Zero Clutter) */}
              {product.free_delivery && (
                <div className="sm:hidden flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-black text-white dark:bg-white dark:text-black text-[15px] font-black tracking-tight text-center">
                  <Truck className="w-5 h-5 shrink-0 text-emerald-400 dark:text-emerald-600" />
                  <span>
                    {isBn ? 'সারাদেশে ডেলিভারি সম্পূর্ণ ফ্রি!' : 'FREE DELIVERY NATIONWIDE!'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Key Features Preview (when specifications exist) */}
          {product.specifications.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[14px] sm:text-[15px] font-bold text-black dark:text-white">
                {isBn ? 'মূল বৈশিষ্ট্যসমূহ' : 'Key Features'}
              </h2>
              <ul className="space-y-1 text-[13px] text-neutral-700 dark:text-neutral-300">
                {product.specifications.slice(0, 4).map((spec, idx) => (
                  <li key={idx} className="leading-relaxed">
                    <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                      {spec.key}:
                    </span>{' '}
                    <span>{spec.value}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#product-specifications"
                className="inline-block text-[13px] font-bold text-black dark:text-white underline underline-offset-4 hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors pt-0.5"
              >
                {isBn ? 'বিস্তারিত তথ্য দেখুন' : 'View More Info'}
              </a>
            </div>
          )}

          {/* Variants Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isBn ? 'ভ্যারিয়েন্ট / এডিশন নির্বাচন করুন:' : 'Choose Configuration / Edition:'}
              </label>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const isSelected = selectedVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-4 py-2.5 rounded-full text-xs font-bold border transition-all ${
                        isSelected
                          ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black shadow-sm'
                          : 'border-slate-200 dark:border-neutral-700 hover:border-[#B91C1C] hover:text-[#B91C1C] text-slate-700 dark:text-neutral-300 bg-[#F4F5F6] dark:bg-neutral-900'
                      }`}
                    >
                      {variant.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity, Favourite & Add to Cart Row + Prominent Full-Width Order Now Button */}
          <div className="space-y-3 pt-1">
            {/* Row 1: Quantity + Favourite Heart + Add to Cart inline */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center h-[46px] sm:h-[50px] border border-neutral-300 dark:border-neutral-700 rounded-full overflow-hidden bg-[#F4F5F6] dark:bg-neutral-900 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 sm:px-4 h-full text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B91C1C] transition-colors"
                >
                  -
                </button>
                <span className="px-2.5 sm:px-3.5 text-xs sm:text-sm font-black text-center min-w-[28px] sm:min-w-[34px]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(Math.max(1, currentStock), quantity + 1))}
                  disabled={isPurchaseDisabled}
                  className="px-3 sm:px-4 h-full text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B91C1C] transition-colors disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`w-[46px] h-[46px] sm:w-[50px] sm:h-[50px] shrink-0 rounded-full border flex items-center justify-center transition-colors ${
                  isWishlisted
                    ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                    : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-600 dark:text-neutral-300 hover:text-[#B91C1C] hover:border-[#B91C1C]'
                }`}
                title="Save to Wishlist"
                aria-label="Save to Wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => addToCart(product, quantity, selectedVariant)}
                disabled={isPurchaseDisabled}
                className="flex-1 h-[46px] sm:h-[50px] px-3 sm:px-5 rounded-full border-2 border-black dark:border-white bg-white dark:bg-neutral-950 text-black dark:text-white hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white text-xs sm:text-[15px] font-extrabold tracking-wide transition-all flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-40 active:scale-[0.99]"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="truncate">{t.addToCart}</span>
              </button>
            </div>

            {/* Row 2: Full-Width Order Now / Buy Now Button (Same Height, Larger Bold Text!) */}
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isPurchaseDisabled}
              className="w-full h-[52px] sm:h-[56px] px-6 rounded-full bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-lg sm:text-[20px] font-black tracking-wide transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-40 active:scale-[0.99]"
            >
              <span>
                {currentStock <= 0
                  ? isBn
                    ? 'স্টক শেষ'
                    : 'Out Of Stock'
                  : isPriceTBA
                  ? isBn
                    ? 'মূল্য শীঘ্রই ঘোষণা হবে'
                    : 'Price To Be Announced'
                  : t.buyNow}
              </span>
            </button>
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-foreground shrink-0" />
              <span>{product.warranty || (isBn ? '১ বছরের অফিশিয়াল ওয়ারেন্টি' : '1 Year Official Warranty')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 shrink-0 text-foreground" />
              <span className={product.free_delivery ? 'font-bold text-foreground' : ''}>
                {product.free_delivery
                  ? isBn
                    ? 'সারাদেশে ফ্রি ডেলিভারি (৳০)'
                    : 'Free Delivery Nationwide (৳0)'
                  : isBn
                  ? '২৪-৪৮ ঘণ্টায় ঢাকায় ডেলিভারি'
                  : '24-48h Dhaka Delivery'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-foreground shrink-0" />
              <span>{isBn ? '৭ দিনের রিটার্ন পলিসি' : '7-Day Return Policy'}</span>
            </div>
          </div>

          {/* PC-Only Animated Related Products Slideshow (2 Products at a Time) */}
          {totalDesktopRelatedSlides > 0 && (
            <div
              className="hidden lg:flex flex-col pt-4 mt-auto border-t border-neutral-200/80 dark:border-neutral-800"
              onMouseEnter={() => setIsRelatedSliderPaused(true)}
              onMouseLeave={() => setIsRelatedSliderPaused(false)}
            >
              {/* Slider Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-black dark:bg-white" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-black dark:text-white">
                    {isBn ? 'সম্পর্কিত পণ্যসমূহ' : 'Related Products'}
                  </h3>
                  {totalDesktopRelatedSlides > 1 && (
                    <span className="text-[11px] font-semibold text-neutral-400">
                      ({relatedSlideIndex + 1}/{totalDesktopRelatedSlides})
                    </span>
                  )}
                </div>

                {totalDesktopRelatedSlides > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setRelatedSlideIndex(
                          (prev) => (prev - 1 + totalDesktopRelatedSlides) % totalDesktopRelatedSlides
                        )
                      }
                      aria-label={isBn ? 'পূর্ববর্তী স্লাইড' : 'Previous slide'}
                      className="w-7 h-7 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-black dark:text-white hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-all flex items-center justify-center"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRelatedSlideIndex((prev) => (prev + 1) % totalDesktopRelatedSlides)
                      }
                      aria-label={isBn ? 'পরবর্তী স্লাইড' : 'Next slide'}
                      className="w-7 h-7 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-black dark:text-white hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-all flex items-center justify-center"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Animated Horizontal Slideshow Viewport */}
              <div className="overflow-hidden rounded-2xl">
                <div
                  className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateX(-${relatedSlideIndex * 100}%)` }}
                >
                  {desktopRelatedSlides.map((pair, slideIdx) => (
                    <div
                      key={slideIdx}
                      className="w-full shrink-0 grid grid-cols-2 gap-3"
                    >
                      {pair.map((item) => {
                        const itemName = isBn ? item.name_bn || item.name : item.name;
                        const itemPrice = item.sale_price ?? item.regular_price;
                        const itemTBA = itemPrice <= 0;
                        const itemDiscount =
                          !itemTBA &&
                          Boolean(
                            item.sale_price &&
                              item.sale_price > 0 &&
                              item.sale_price < item.regular_price
                          );
                        const itemDiscountPct = itemDiscount
                          ? Math.round(
                              ((item.regular_price - item.sale_price!) / item.regular_price) * 100
                            )
                          : 0;
                        const itemImg =
                          item.images[0]?.image_url ||
                          'https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop';

                        return (
                          <Link
                            key={`${slideIdx}-${item.id}`}
                            href={`/products/${item.slug}`}
                            className="group flex flex-col rounded-2xl bg-[#F4F5F6] dark:bg-neutral-900/80 border border-neutral-200/80 dark:border-neutral-800 overflow-hidden hover:border-[#B91C1C]/50 hover:shadow-[0_10px_24px_rgba(185,28,28,0.12)] transition-all duration-300"
                          >
                            <div className="h-32 xl:h-36 w-full bg-white dark:bg-neutral-950 overflow-hidden">
                              <img
                                src={itemImg}
                                alt={itemName}
                                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                                loading="lazy"
                              />
                            </div>
                            <div className="p-2.5 flex flex-col gap-1 flex-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 truncate">
                                {item.brand?.name || 'NS TechSphere'}
                              </span>
                              <span className="text-xs font-bold text-black dark:text-white line-clamp-1 group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] transition-colors">
                                {itemName}
                              </span>
                              <div className="flex items-center justify-between gap-1 pt-0.5 mt-auto">
                                <div className="flex items-baseline gap-1.5 min-w-0">
                                  <span className="text-[13px] font-black text-black dark:text-white tracking-tight truncate">
                                    {itemTBA
                                      ? isBn
                                        ? 'শীঘ্রই আসছে'
                                        : 'TBA'
                                      : formatPrice(itemPrice, settings.general.currency_symbol)}
                                  </span>
                                  {itemDiscount && (
                                    <span className="text-[10px] text-neutral-400 line-through font-medium">
                                      {formatPrice(
                                        item.regular_price,
                                        settings.general.currency_symbol
                                      )}
                                    </span>
                                  )}
                                </div>
                                {itemDiscount && itemDiscountPct > 0 && (
                                  <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-[#B91C1C]/12 text-[#B91C1C] dark:bg-[#B91C1C]/25 dark:text-[#FCA5A5] text-[9.5px] font-extrabold">
                                    -{itemDiscountPct}%
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Slide Progress Dots */}
              {totalDesktopRelatedSlides > 1 && (
                <div className="flex items-center justify-center gap-1.5 mt-3">
                  {desktopRelatedSlides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setRelatedSlideIndex(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        relatedSlideIndex === idx
                          ? 'w-6 bg-black dark:bg-white'
                          : 'w-1.5 bg-neutral-300 dark:bg-neutral-700 hover:bg-[#B91C1C]'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Bar on Scroll (Positioned left of WhatsApp on mobile/tablet, centered above dock on desktop) */}
      {showStickyBar && (
        <div className="fixed bottom-[72px] lg:bottom-[76px] left-2.5 right-[64px] sm:left-4 sm:right-[72px] lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:w-[92%] lg:max-w-[760px] z-40 p-1.5 sm:p-2.5 rounded-full bg-white/95 dark:bg-neutral-950/95 backdrop-blur-xl border border-neutral-200/90 dark:border-neutral-800 shadow-[0_10px_32px_rgba(0,0,0,0.16)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.6)] mobile-dock-sync animate-in slide-in-from-bottom duration-200">
          <div className="w-full px-1 sm:px-2 flex items-center justify-between gap-1.5 sm:gap-4">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              <img
                src={selectedImage}
                alt=""
                className="w-8 h-8 sm:w-11 sm:h-11 object-cover rounded-full sm:rounded-xl border border-neutral-200 dark:border-neutral-800 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[10.5px] sm:text-xs font-bold text-foreground truncate max-w-[76px] sm:max-w-xs">
                  {displayName}
                </div>
                <div className="text-[11.5px] sm:text-xs font-black text-foreground">
                  {isPriceTBA
                    ? isBn
                      ? 'শীঘ্রই ঘোষণা হবে'
                      : 'To be announced'
                    : formatPrice(currentPrice, settings.general.currency_symbol)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => addToCart(product, quantity, selectedVariant)}
                disabled={isPurchaseDisabled}
                className="px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-full border border-black dark:border-white bg-white dark:bg-neutral-950 text-black dark:text-white text-[11px] sm:text-xs font-bold whitespace-nowrap hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-colors disabled:opacity-40"
              >
                <span className="sm:hidden">{isBn ? 'কার্ট' : 'Cart'}</span>
                <span className="hidden sm:inline">{t.addToCart}</span>
              </button>
              <button
                onClick={handleBuyNow}
                disabled={isPurchaseDisabled}
                className="px-3 sm:px-6 py-2 sm:py-2.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-[11px] sm:text-xs font-extrabold whitespace-nowrap hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white shadow-md transition-colors disabled:opacity-40"
              >
                {t.buyNow}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Description & Technical Specifications */}
      <div id="product-specifications" className="grid grid-cols-1 lg:grid-cols-3 gap-7 lg:gap-10 pt-2 scroll-mt-24">
        <div className="lg:col-span-2 space-y-6 rounded-[24px] lg:rounded-[30px] bg-white dark:bg-[#101818] border border-slate-200/80 dark:border-neutral-800 p-5 sm:p-8 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-black tekzo-gradient-text">
            {isBn ? 'পণ্যের বিস্তারিত ও বিবরণ' : 'Device Overview & Details'}
          </h2>
          <FormattedProductDescription text={displayDescription} />

          {/* Technical Specifications */}
          {product.specifications.length > 0 && (
            <div className="pt-4 space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-black dark:text-white">
                {t.specifications}
              </h3>
              <div className="rounded-2xl border border-slate-200/80 dark:border-neutral-800 overflow-hidden">
                <table className="w-full text-xs">
                  <tbody>
                    {product.specifications.map((spec, i) => (
                      <tr
                        key={i}
                        className={
                          i % 2 === 0
                            ? 'bg-[#EFF4F4]/60 dark:bg-neutral-900/50'
                            : 'bg-white dark:bg-transparent'
                        }
                      >
                        <td className="py-3 px-4 font-bold text-slate-600 dark:text-neutral-400 w-1/3 border-b border-slate-200/60 dark:border-neutral-800/60">
                          {spec.key}
                        </td>
                        <td className="py-3 px-4 text-slate-900 dark:text-white font-semibold border-b border-slate-200/60 dark:border-neutral-800/60">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Customer Reviews with Reactions & Replies */}
        <div className="rounded-[24px] lg:rounded-[30px] bg-white dark:bg-[#101818] border border-slate-200/80 dark:border-neutral-800 p-5 sm:p-6 shadow-xs h-fit">
          <ProductReviewsSection
            productId={product.id}
            reviews={reviews}
            setReviews={setReviews}
          />
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="pt-4 space-y-5">
          <h2 className="text-xl sm:text-2xl font-black tekzo-gradient-text">{t.relatedProducts}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
            {relatedProducts.slice(0, 5).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
