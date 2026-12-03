'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Product } from '@/types';
import { useApp } from '@/lib/context/app-context';
import { formatPrice } from '@/lib/utils';
import { ShoppingBag, Heart, Star, Check } from 'lucide-react';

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
  const isPriceTBA = currentPrice <= 0;
  const hasDiscount = Boolean(
    !isPriceTBA && product.sale_price && product.sale_price > 0 && product.sale_price < product.regular_price
  );
  const discountPercent = hasDiscount
    ? Math.round(((product.regular_price - product.sale_price!) / product.regular_price) * 100)
    : 0;

  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 8;
  const isOutOfStock = product.stock_quantity <= 0;
  const isPurchaseDisabled = isOutOfStock || isPriceTBA;

  // Secondary image on hover if available
  const primaryImg = product.images[0]?.image_url || '/placeholder.png';
  const secondaryImg = product.images[1]?.image_url || primaryImg;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isPurchaseDisabled) return;
    addToCart(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1200);
  };

  const handleOrderNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isPurchaseDisabled) return;
    addToCart(product, 1);
    router.push('/checkout');
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col rounded-2xl xl:rounded-[24px] bg-[#F4F5F6] dark:bg-[#121a1a] border border-slate-200/80 dark:border-neutral-800/90 overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_34px_rgba(185,28,28,0.14)] hover:border-[#B91C1C]/45 hover:-translate-y-0.5 transition-all duration-300"
    >
      {/* Upper Pure White Image Frame (100% Clean Image — ZERO overlay text!) */}
      <div className="relative aspect-square w-full bg-white dark:bg-[#0c1212] rounded-t-2xl xl:rounded-t-[24px] overflow-hidden">
        {/* Minimal Wishlist Heart Icon Only */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label="Toggle Wishlist"
          className={`absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border transition-all shadow-xs ${
            isWishlisted
              ? 'bg-[#B91C1C] text-white border-[#B91C1C] scale-105'
              : 'bg-white/90 dark:bg-neutral-900/90 text-slate-400 hover:text-[#B91C1C] hover:border-[#B91C1C]/40 border-slate-200/80 dark:border-neutral-700'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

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
          className="text-xs sm:text-[13.5px] md:text-[14.5px] font-bold text-slate-900 dark:text-neutral-100 line-clamp-2 hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors mb-2 leading-snug flex-1"
        >
          {displayName}
        </Link>

        {/* Low Stock Bar */}
        {isLowStock && (
          <div className="mb-2 space-y-1">
            <div className="flex justify-between text-[9.5px] sm:text-[10.5px] font-bold text-[#B91C1C] dark:text-[#F87171]">
              <span>
                {isBn ? `মাত্র ${product.stock_quantity}টি বাকি` : `Only ${product.stock_quantity} left`}
              </span>
            </div>
            <div className="w-full h-1 rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-[#B91C1C] rounded-full"
                style={{ width: `${Math.min(100, (product.stock_quantity / 10) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Price Row + Luxury Red Discount Pill */}
        <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-200/80 dark:border-neutral-800 mb-2.5">
          <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0 min-w-0">
            <span className="text-[14px] sm:text-[15.5px] md:text-base font-black text-slate-900 dark:text-white tracking-tight">
              {isPriceTBA
                ? isBn
                  ? 'শীঘ্রই ঘোষণা হবে'
                  : 'To be announced'
                : formatPrice(currentPrice, settings.general.currency_symbol)}
            </span>
            {hasDiscount && (
              <span className="text-[10px] sm:text-[11px] text-slate-400 line-through font-medium">
                {formatPrice(product.regular_price, settings.general.currency_symbol)}
              </span>
            )}
          </div>

          {hasDiscount && discountPercent > 0 && (
            <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#B91C1C]/12 text-[#B91C1C] dark:bg-[#B91C1C]/25 dark:text-[#FCA5A5] text-[9.5px] sm:text-[10.5px] font-extrabold tracking-tight">
              {isBn ? `${discountPercent}% ছাড়` : `${discountPercent}% OFF`}
            </span>
          )}
        </div>

        {/* Unified Side-by-Side Action Buttons on BOTH Mobile & Desktop (Solid Black/White + Luxury Red Hover) */}
        <div className="grid grid-cols-2 gap-1.5 mt-auto">
          {/* Left: Crisp White & Black Outline Add to Cart */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isPurchaseDisabled}
            aria-label="Add to cart"
            className={`flex items-center justify-center gap-1 w-full h-9 sm:h-[34px] px-1.5 sm:px-2 rounded-full text-[10.5px] sm:text-[11px] font-extrabold whitespace-nowrap border transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
              isAdded
                ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-xs'
                : 'bg-white text-black border-black/85 hover:bg-[#B91C1C] hover:text-white hover:border-[#B91C1C] dark:bg-neutral-950 dark:text-white dark:border-white/80 dark:hover:bg-[#B91C1C] dark:hover:border-[#B91C1C]'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3 h-3 shrink-0" />
                <span className="truncate">{isBn ? 'যুক্ত' : 'Added'}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3 h-3 shrink-0" />
                <span className="truncate">{isBn ? 'কার্ট' : 'Add Cart'}</span>
              </>
            )}
          </button>

          {/* Right: Solid Black & White Order Now / Buy Now Button (Luxurious Red on Hover) */}
          <button
            type="button"
            onClick={handleOrderNow}
            disabled={isPurchaseDisabled}
            className="flex items-center justify-center gap-1 w-full h-9 sm:h-[34px] px-1.5 sm:px-2 rounded-full bg-black text-white hover:bg-[#B91C1C] dark:bg-white dark:text-black dark:hover:bg-[#B91C1C] dark:hover:text-white text-[10.5px] sm:text-[11px] font-extrabold whitespace-nowrap shadow-xs active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="truncate">{isBn ? 'অর্ডার করুন' : 'Order Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
