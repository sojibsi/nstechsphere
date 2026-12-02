'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Product } from '@/types';
import { useApp } from '@/lib/context/app-context';
import { formatPrice } from '@/lib/utils';
import { ShoppingBag, Heart, Star, Check, ArrowRight, ShieldCheck, Truck } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { language, settings, addToCart, wishlist, toggleWishlist } = useApp();
  const isBn = language === 'bn';
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const isWishlisted = wishlist.includes(product.id);
  const displayName = isBn ? product.name_bn || product.name : product.name;
  const currentPrice = product.sale_price ?? product.regular_price;
  const hasDiscount = Boolean(product.sale_price && product.sale_price < product.regular_price);
  const discountPercent = hasDiscount
    ? Math.round(((product.regular_price - product.sale_price!) / product.regular_price) * 100)
    : 0;

  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 8;
  const isOutOfStock = product.stock_quantity <= 0;

  // Primary category label for Tekzo bottom-right notched tab
  const primaryCat = product.categories?.[0];
  const categoryLabel = primaryCat
    ? isBn
      ? primaryCat.name_bn || primaryCat.name
      : primaryCat.name
    : product.brand?.name || (isBn ? 'গ্যাজেট' : 'Gadget');

  // Secondary image on hover if available
  const primaryImg = product.images[0]?.image_url || '/placeholder.png';
  const secondaryImg = product.images[1]?.image_url || primaryImg;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1200);
  };

  const handleOrderNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
    router.push('/checkout');
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col rounded-2xl xl:rounded-[24px] bg-[#F4F5F6] dark:bg-[#121a1a] border border-slate-200/80 dark:border-neutral-800/90 overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_34px_rgba(14,122,128,0.13)] hover:border-[#0e7a80]/45 hover:-translate-y-0.5 transition-all duration-300"
    >
      {/* Upper Pure White Image Frame (Tekzo Signature Architecture) */}
      <div className="relative aspect-square w-full bg-white dark:bg-[#0c1212] rounded-t-2xl xl:rounded-t-[24px] overflow-hidden">
        {/* Top-Left: Wishlist + Optional Free Delivery Pill */}
        <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label="Toggle Wishlist"
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border transition-all shadow-xs ${
              isWishlisted
                ? 'bg-[#e55a40] text-white border-[#e55a40] scale-105'
                : 'bg-white/90 dark:bg-neutral-900/90 text-slate-400 hover:text-[#e55a40] border-slate-200/80 dark:border-neutral-700'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          {product.free_delivery && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] sm:text-[10px] font-extrabold tracking-tight shadow-xs pointer-events-none">
              <Truck className="w-2.5 h-2.5 shrink-0" />
              <span>{isBn ? 'ফ্রি ডেলিভারি' : 'Free Delivery'}</span>
            </span>
          )}
        </div>

        {/* Top-Right: Official Warranty Pill */}
        <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-10 pointer-events-none hidden xs:flex sm:flex">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0e7a80]/10 dark:bg-[#0e7a80]/25 border border-[#0e7a80]/20 text-[#0b666b] dark:text-teal-300 text-[9px] sm:text-[10px] font-bold">
            <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
            <span>{isBn ? 'অরিজিনাল' : 'Official'}</span>
          </span>
        </div>

        {/* Product Image Link */}
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={isHovered && secondaryImg !== primaryImg ? secondaryImg : primaryImg}
            alt={displayName}
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=800&auto=format&fit=crop';
            }}
          />
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] flex items-center justify-center">
              <span className="px-3.5 py-1.5 rounded-full bg-white text-slate-900 text-[11px] font-black uppercase tracking-widest shadow-md">
                {isBn ? 'স্টক শেষ' : 'Sold Out'}
              </span>
            </div>
          )}
        </Link>

        {/* Bottom-Right Notched Category Tab (Seamlessly blends into #F4F5F6 body) */}
        <div className="absolute bottom-0 right-0 z-10 max-w-[75%] pointer-events-none">
          <span className="block truncate rounded-tl-2xl bg-[#F4F5F6] dark:bg-[#121a1a] text-[#0b666b] dark:text-teal-400 text-[9.5px] sm:text-[10.5px] font-extrabold px-2.5 sm:px-3 py-1 tracking-tight">
            {categoryLabel}
          </span>
        </div>
      </div>

      {/* Lower Body (#F4F5F6) */}
      <div className="px-2.5 sm:px-3.5 pt-2.5 pb-3 sm:pb-3.5 flex flex-col flex-1">
        {/* Brand & Rating */}
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] mb-1">
          <span className="text-slate-500 dark:text-neutral-400 font-bold uppercase tracking-wider truncate mr-1">
            {product.brand?.name || 'NS TechSphere'}
          </span>
          <div className="flex items-center gap-0.5 font-bold text-slate-700 dark:text-neutral-300 shrink-0">
            <Star className="w-3 h-3 fill-[#f59e0b] text-[#f59e0b]" />
            <span>{product.rating || '4.9'}</span>
          </div>
        </div>

        {/* Product Title */}
        <Link
          href={`/products/${product.slug}`}
          className="text-xs sm:text-[13.5px] md:text-[14.5px] font-bold text-slate-800 dark:text-neutral-100 line-clamp-2 hover:text-[#0e7a80] dark:hover:text-teal-400 transition-colors mb-2 leading-snug flex-1"
        >
          {displayName}
        </Link>

        {/* Low Stock Bar */}
        {isLowStock && (
          <div className="mb-2 space-y-1">
            <div className="flex justify-between text-[9.5px] sm:text-[10.5px] font-bold text-[#e55a40]">
              <span>
                {isBn ? `মাত্র ${product.stock_quantity}টি বাকি` : `Only ${product.stock_quantity} left`}
              </span>
            </div>
            <div className="w-full h-1 rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0e7a80] to-[#e55a40] rounded-full"
                style={{ width: `${Math.min(100, (product.stock_quantity / 10) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Price Row + Coral Discount Badge */}
        <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-200/80 dark:border-neutral-800 mb-2.5">
          <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0 min-w-0">
            <span className="text-[14px] sm:text-[15.5px] md:text-base font-black text-slate-900 dark:text-white tracking-tight">
              {formatPrice(currentPrice, settings.general.currency_symbol)}
            </span>
            {hasDiscount && (
              <span className="text-[10px] sm:text-[11px] text-slate-400 line-through font-medium">
                {formatPrice(product.regular_price, settings.general.currency_symbol)}
              </span>
            )}
          </div>

          {hasDiscount && discountPercent > 0 && (
            <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#e55a40]/12 text-[#e55a40] dark:bg-[#e55a40]/20 dark:text-[#ff856d] text-[9.5px] sm:text-[10.5px] font-extrabold tracking-tight">
              {isBn ? `${discountPercent}% ছাড়` : `${discountPercent}% OFF`}
            </span>
          )}
        </div>

        {/* Mobile Actions: Quick Cart Pill + Full-Width Tekzo Gradient Order Now Button */}
        <div className="flex sm:hidden items-center gap-1.5 mt-auto">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            aria-label="Add to cart"
            className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center border transition-all active:scale-95 disabled:opacity-40 ${
              isAdded
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-400'
                : 'bg-white dark:bg-neutral-900 text-[#0e7a80] border-[#0e7a80]/40 hover:border-[#0e7a80]'
            }`}
          >
            {isAdded ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <ShoppingBag className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={handleOrderNow}
            disabled={isOutOfStock}
            className="flex-1 h-9 px-2.5 rounded-full bg-gradient-to-r from-[#0e7a80] to-[#e55a40] text-white text-[11.5px] font-extrabold tracking-wide flex items-center justify-center gap-1 shadow-xs active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="truncate">{isBn ? 'অর্ডার করুন' : 'Order Now'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Desktop Actions: Tekzo Dual Pill Row (Gradient-Bordered Add to Cart + Solid Gradient Buy Now) */}
        <div className="hidden sm:grid grid-cols-2 gap-1.5 mt-auto">
          {/* Left: Gradient-Bordered Add to Cart */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            aria-label="Add to cart"
            className={`group/btn rounded-full p-[1.5px] transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
              isAdded
                ? 'bg-emerald-500'
                : 'bg-gradient-to-r from-[#0e7a80] to-[#e55a40] hover:shadow-sm'
            }`}
          >
            <span
              className={`flex items-center justify-center gap-1 w-full py-1.5 px-2 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors ${
                isAdded
                  ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-300'
                  : 'bg-white dark:bg-[#0c1212] text-slate-800 dark:text-white group-hover/btn:bg-transparent group-hover/btn:text-white'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-3 h-3 shrink-0" />
                  <span>{isBn ? 'যুক্ত হয়েছে' : 'Added'}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3 h-3 shrink-0" />
                  <span className="truncate">{isBn ? 'কার্ট' : 'Add to Cart'}</span>
                </>
              )}
            </span>
          </button>

          {/* Right: Solid Gradient Buy Now */}
          <button
            type="button"
            onClick={handleOrderNow}
            disabled={isOutOfStock}
            className="flex items-center justify-center gap-1 w-full py-1.5 px-2 rounded-full bg-gradient-to-r from-[#0e7a80] to-[#e55a40] text-white text-[11px] font-extrabold whitespace-nowrap shadow-xs hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="truncate">{isBn ? 'এখনই কিনুন' : 'Buy Now'}</span>
            <ArrowRight className="w-3 h-3 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}
