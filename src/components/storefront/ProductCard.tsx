'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Product } from '@/types';
import { useApp } from '@/lib/context/app-context';
import { formatPrice } from '@/lib/utils';
import { ShoppingBag, Heart, Star, Check, ArrowRight } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { language, settings, addToCart, wishlist, toggleWishlist, t } = useApp();
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const isWishlisted = wishlist.includes(product.id);
  const displayName = language === 'bn' ? product.name_bn || product.name : product.name;
  const currentPrice = product.sale_price ?? product.regular_price;
  const hasDiscount = product.sale_price && product.sale_price < product.regular_price;
  const discountPercent = hasDiscount
    ? Math.round(((product.regular_price - product.sale_price!) / product.regular_price) * 100)
    : 0;

  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 8;
  const isOutOfStock = product.stock_quantity <= 0;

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
      className="group relative flex flex-col rounded-2xl border border-neutral-200/80 dark:border-neutral-800/80 liquid-glass overflow-hidden hover:border-black dark:hover:border-white transition-all duration-300 shadow-subtle hover:shadow-glass"
    >
      {/* Top Badges */}
      <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 flex flex-col gap-1 pointer-events-none">
        {hasDiscount && (
          <span className="px-2 py-0.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-[10px] sm:text-xs font-black uppercase tracking-wider border border-neutral-700/40">
            {language === 'bn' ? `${discountPercent}% ছাড়` : `Save ${discountPercent}%`}
          </span>
        )}
        {product.is_featured && (
          <span className="px-2 py-0.5 rounded-full bg-black text-white dark:bg-white dark:text-black border border-neutral-700/40 text-[10px] sm:text-xs font-bold uppercase tracking-wider">
            {language === 'bn' ? 'ফিচার্ড' : 'Featured'}
          </span>
        )}
        {product.free_delivery && (
          <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shadow-xs">
            {language === 'bn' ? 'ফ্রি ডেলিভারি' : 'Free Delivery'}
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        aria-label="Toggle Wishlist"
        className={`absolute top-2 right-2 sm:top-3 sm:right-3 z-10 p-1.5 sm:p-2 rounded-full liquid-glass-btn transition-all ${
          isWishlisted
            ? 'text-black dark:text-white scale-110 ring-1 ring-neutral-400'
            : 'text-neutral-400 hover:text-foreground opacity-80 hover:opacity-100'
        }`}
      >
        <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
      </button>

      {/* Image Container with Smooth Secondary Hover Transition */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square w-full overflow-hidden bg-neutral-50 dark:bg-neutral-900/60 block"
      >
        <img
          src={isHovered && secondaryImg !== primaryImg ? secondaryImg : primaryImg}
          alt={product.name}
          className="w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=800&auto=format&fit=crop';
          }}
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-white text-black text-[11px] font-black uppercase tracking-widest">
              {language === 'bn' ? 'স্টক শেষ' : 'Sold Out'}
            </span>
          </div>
        )}
      </Link>

      {/* Product Information */}
      <div className="p-3 sm:p-4 md:p-5 flex flex-col flex-1">
        {/* Brand & Rating Bar */}
        <div className="flex items-center justify-between text-[10px] sm:text-xs mb-1.5 sm:mb-2">
          <span className="text-neutral-400 font-bold uppercase tracking-wider truncate mr-1">
            {product.brand?.name || (language === 'bn' ? 'অরিজিনাল' : 'Authentic')}
          </span>
          <div className="flex items-center gap-1 font-bold text-neutral-700 dark:text-neutral-300 shrink-0">
            <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current text-foreground" />
            <span>{product.rating || '4.9'}</span>
          </div>
        </div>

        {/* Title */}
        <Link
          href={`/products/${product.slug}`}
          className="text-xs sm:text-sm md:text-base font-bold text-foreground line-clamp-2 hover:underline mb-2 sm:mb-3 leading-snug flex-1"
        >
          {displayName}
        </Link>

        {/* Stock Urgency Indicator */}
        {isLowStock && (
          <div className="mb-2 sm:mb-3 space-y-1">
            <div className="flex justify-between text-[10px] sm:text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              <span>
                {language === 'bn'
                  ? `মাত্র ${product.stock_quantity}টি বাকি`
                  : `Only ${product.stock_quantity} left`}
              </span>
            </div>
            <div className="w-full h-1 sm:h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-neutral-900 dark:bg-neutral-100 rounded-full"
                style={{ width: `${Math.min(100, (product.stock_quantity / 10) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Price & Action */}
        <div className="pt-2 sm:pt-2.5 border-t border-neutral-100 dark:border-neutral-900 mt-auto space-y-2 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-2">
          <div className="flex items-center justify-between sm:block">
            <div className="flex flex-col">
              <span className="text-sm sm:text-sm md:text-base font-black text-foreground tracking-tight">
                {formatPrice(currentPrice, settings.general.currency_symbol)}
              </span>
              {hasDiscount && (
                <span className="text-[10px] sm:text-[11px] text-neutral-400 line-through -mt-0.5 font-normal">
                  {formatPrice(product.regular_price, settings.general.currency_symbol)}
                </span>
              )}
            </div>

            {/* Mobile Quick Add-to-Cart Icon */}
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              aria-label="Add to cart"
              className={`sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-full border transition-all active:scale-95 disabled:opacity-40 ${
                isAdded
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                  : 'border-neutral-300 dark:border-neutral-700 text-foreground bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-100'
              }`}
            >
              {isAdded ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <ShoppingBag className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Mobile Full-Width Order Now Button */}
          <button
            onClick={handleOrderNow}
            disabled={isOutOfStock}
            className="sm:hidden w-full py-2 px-3 rounded-full bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-xs active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>{language === 'bn' ? 'অর্ডার করুন' : 'Order Now'}</span>
            <ArrowRight className="w-3 h-3 shrink-0" />
          </button>

          {/* Desktop Action Button */}
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            aria-label="Add to cart"
            className={`hidden sm:inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 border ${
              isAdded
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800 shadow-xs'
                : 'bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 border-transparent shadow-xs'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500 animate-in zoom-in-50 duration-150 shrink-0" />
                <span className="font-bold text-[11px]">{language === 'bn' ? 'যুক্ত হয়েছে' : 'Added'}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span>{t.addToCart}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
