'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { Product, Category, Brand } from '@/types';
import { formatPrice } from '@/lib/utils';
import {
  Search,
  Mic,
  MicOff,
  ShoppingBag,
  User,
  Sun,
  Moon,
  Globe,
  Heart,
  Package,
  Menu,
  X,
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  ChevronUp,
  Gift,
  Layers,
  Tag,
  Truck,
  Phone,
  Info,
  ShieldCheck,
  RotateCcw,
  LogIn,
  LogOut,
  History,
} from 'lucide-react';

type ActiveDockMenu =
  | null
  | 'categories'
  | 'brands'
  | 'collections'
  | 'discovery'
  | 'profile'
  | 'mobile-menu';

export function Header({
  initialCategories,
  initialBrands,
}: {
  initialCategories?: Category[];
  initialBrands?: Brand[];
}) {
  const {
    theme,
    toggleTheme,
    language,
    setLanguage,
    t,
    cart,
    wishlist,
    setIsCartDrawerOpen,
    settings,
    showToast,
    customer,
    logoutCustomer,
  } = useApp();

  const isBn = language === 'bn';
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === '/';

  const brandName = settings?.general?.brand_name || 'NS TechSphere';
  const logoUrl = settings?.general?.logo_url || '/images/ns-logo.jpg';

  // Active floating dock upward menu state
  const [activeMenu, setActiveMenu] = useState<ActiveDockMenu>(null);
  const [popupCategory, setPopupCategory] = useState<Category | null>(null);
  const [hoveredSubCategoryId, setHoveredSubCategoryId] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileDockHidden, setIsMobileDockHidden] = useState(false);

  // Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dockWrapperRef = useRef<HTMLDivElement>(null);
  const categoryPopupRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isCategoryPopupOpenRef = useRef<boolean>(false);
  const lastScrollYRef = useRef<number>(0);

  useEffect(() => {
    isCategoryPopupOpenRef.current = Boolean(popupCategory);
  }, [popupCategory]);

  // Categories & Brands (SSR hydrated with safe client fallback)
  const [categoriesList, setCategoriesList] = useState<Category[]>(initialCategories || []);
  const [brandsList, setBrandsList] = useState<Brand[]>(initialBrands || []);

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) return;
    fetch('/api/categories')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setCategoriesList(data);
      })
      .catch(() => {});
  }, [initialCategories]);

  useEffect(() => {
    if (initialBrands && initialBrands.length > 0) return;
    fetch('/api/brands')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setBrandsList(data);
      })
      .catch(() => {});
  }, [initialBrands]);

  // Lazy-load suggested products ONLY when search is opened
  useEffect(() => {
    if (!isSearchFocused || suggestedProducts.length > 0) return;
    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Product[]) => {
        if (Array.isArray(data)) {
          const featured = data.filter((p) => p.is_featured).slice(0, 4);
          setSuggestedProducts(featured.length > 0 ? featured : data.slice(0, 4));
        }
      })
      .catch(() => {});
  }, [isSearchFocused, suggestedProducts.length]);

  // Debounced live search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(searchQuery.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(Array.isArray(data) ? data.slice(0, 8) : []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsSearching(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close menus on outside click & Escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(target)) {
        setIsSearchFocused(false);
      }
      const inDock = dockWrapperRef.current?.contains(target);
      const inCategoryPopup = categoryPopupRef.current?.contains(target);
      if (!inDock && !inCategoryPopup) {
        setActiveMenu(null);
        setPopupCategory(null);
        setHoveredSubCategoryId(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (isCategoryPopupOpenRef.current) {
          setPopupCategory(null);
          setHoveredSubCategoryId(null);
        } else {
          setActiveMenu(null);
          setIsSearchFocused(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setActiveMenu(null);
    setPopupCategory(null);
    setHoveredSubCategoryId(null);
    setIsSearchFocused(false);
    setIsMobileDockHidden(false);
    lastScrollYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
  }, [pathname]);

  // Scroll listener (Top search bar + Mobile bottom dock smooth auto-hide / fast reveal)
  useEffect(() => {
    let rafId: number | null = null;
    lastScrollYRef.current = window.scrollY || 0;

    const updateOnScroll = () => {
      rafId = null;
      const currentY = Math.max(0, window.scrollY);
      setIsScrolled(currentY > 36);

      const delta = currentY - lastScrollYRef.current;

      if (currentY < 40) {
        // Always show near top of page
        setIsMobileDockHidden(false);
      } else if (delta > 6 && currentY > 64) {
        // Finger swiping bottom-to-top (scrolling down): smoothly hide downward & fade out
        setIsMobileDockHidden(true);
      } else if (delta < -2) {
        // Finger swiping top-to-bottom (scrolling up): reveal VERY FAST & fade in
        setIsMobileDockHidden(false);
      }

      lastScrollYRef.current = currentY;
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateOnScroll);
      }
    };

    updateOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchFocused(false);
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Interactive Voice Search matching Tekzo's microphone icon
  const handleVoiceSearch = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognitionAPI =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      showToast(
        isBn
          ? 'আপনার ব্রাউজারে ভয়েস সার্চ সাপোর্ট নেই — অনুগ্রহ করে টাইপ করে খুঁজুন।'
          : 'Voice search is not supported in this browser — please type to search.',
        'info'
      );
      searchInputRef.current?.focus();
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechRecognitionAPI as any)();
      recognition.lang = isBn ? 'bn-BD' : 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setIsListening(true);
      recognition.onresult = (event: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setSearchQuery(transcript);
          setIsSearchFocused(true);
          searchInputRef.current?.focus();
        }
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const cancelCloseHoverMenu = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const openCategoryPopupNow = (cat: Category) => {
    cancelCloseHoverMenu();
    setPopupCategory(cat);
    setHoveredSubCategoryId(null);
  };

  const openHoverMenu = (menu: ActiveDockMenu) => {
    cancelCloseHoverMenu();
    if (menu !== 'categories') {
      setPopupCategory(null);
      setHoveredSubCategoryId(null);
    }
    setActiveMenu(menu);
  };

  const scheduleCloseHoverMenu = () => {
    cancelCloseHoverMenu();
    if (isCategoryPopupOpenRef.current) return;
    hoverCloseTimerRef.current = setTimeout(() => {
      if (!isCategoryPopupOpenRef.current) {
        setActiveMenu(null);
      }
    }, 180);
  };

  const toggleDockMenu = (menu: ActiveDockMenu) => {
    cancelCloseHoverMenu();
    if (menu !== 'categories') {
      setPopupCategory(null);
      setHoveredSubCategoryId(null);
    }
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const shouldHideMobileChrome =
    isMobileDockHidden && !activeMenu && !popupCategory;

  // Broadcast synchronized mobile dock visibility state to WhatsApp button & Sticky Buy Bar
  useEffect(() => {
    document.documentElement.dataset.mobileDockHidden = shouldHideMobileChrome
      ? 'true'
      : 'false';
    return () => {
      document.documentElement.dataset.mobileDockHidden = 'false';
    };
  }, [shouldHideMobileChrome]);

  const totalCartItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  // WhatsApp URL formatter
  const rawNumber = settings?.general?.whatsapp || '01642603236';
  let cleanWhatsApp = rawNumber.replace(/[^0-9]/g, '');
  if (cleanWhatsApp.startsWith('01') && cleanWhatsApp.length === 11) {
    cleanWhatsApp = `88${cleanWhatsApp}`;
  } else if (!cleanWhatsApp.startsWith('880') && cleanWhatsApp.startsWith('1')) {
    cleanWhatsApp = `880${cleanWhatsApp}`;
  }
  const whatsappUrl = `https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
    isBn
      ? `আসসালামু আলাইকুম ${brandName}, আমি একটি প্রোডাক্ট সম্পর্কে জানতে চাচ্ছি।`
      : `Hello ${brandName}, I would like to inquire about a product.`
  )}`;

  // Live Search Dropdown Body (Dark Obsidian Liquid Glass: White text default -> Black text on White hover!)
  const renderSearchDropdown = () => (
    <div className="p-3 sm:p-4 text-white">
      {isSearching ? (
        <div className="py-8 text-center text-xs text-white/80 flex items-center justify-center gap-2">
          <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          <span>{isBn ? 'খোঁজা হচ্ছে...' : 'Searching catalog...'}</span>
        </div>
      ) : searchQuery.trim() ? (
        searchResults.length > 0 ? (
          <div>
            <div className="flex items-center justify-between px-2 py-1.5 text-[11px] font-extrabold text-white uppercase tracking-wider border-b border-white/15 mb-2">
              <span>
                {isBn
                  ? `ফলাফল (${searchResults.length}টি)`
                  : `Products Found (${searchResults.length})`}
              </span>
              <span className="text-[10px] text-white/70">{brandName}</span>
            </div>
            <div className="space-y-1">
              {searchResults.map((product) => {
                const currentPrice = product.sale_price ?? product.regular_price;
                const hasDiscount =
                  product.sale_price && product.sale_price < product.regular_price;
                const displayName = isBn ? product.name_bn || product.name : product.name;
                const img = product.images?.[0]?.image_url || '/placeholder.png';

                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={() => setIsSearchFocused(false)}
                    className="flex items-center gap-3 p-2 rounded-xl text-white hover:bg-white hover:text-black transition-colors group"
                  >
                    <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-white border border-white/20 shrink-0">
                      <img
                        src={img}
                        alt={displayName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-white group-hover:text-black truncate transition-colors">
                        {displayName}
                      </div>
                      <div className="text-[10px] text-white/70 group-hover:text-neutral-600 font-medium transition-colors">
                        {product.brand?.name || (isBn ? 'গ্যাজেট' : 'Gadgets')} •{' '}
                        {(isBn && product.categories?.[0]?.name_bn
                          ? product.categories[0].name_bn
                          : product.categories?.[0]?.name) || (isBn ? 'টেক' : 'Tech')}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-black text-white group-hover:text-black transition-colors">
                        {formatPrice(currentPrice, settings.general.currency_symbol)}
                      </div>
                      {hasDiscount && (
                        <div className="text-[10px] text-white/60 group-hover:text-neutral-500 line-through transition-colors">
                          {formatPrice(product.regular_price, settings.general.currency_symbol)}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            <Link
              href={`/products?q=${encodeURIComponent(searchQuery.trim())}`}
              onClick={() => setIsSearchFocused(false)}
              className="mt-3 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-white text-black hover:bg-[#B91C1C] hover:text-white text-xs font-extrabold shadow-sm transition-all"
            >
              <span>
                {isBn
                  ? `সবগুলো ${searchResults.length}টি ফলাফল দেখুন`
                  : `View all ${searchResults.length} results`}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="p-2 text-center">
            <p className="text-xs text-white/80 mb-3">
              {isBn
                ? `"${searchQuery}" এর জন্য কোনো পণ্য পাওয়া যায়নি।`
                : `No products found for "${searchQuery}".`}
            </p>
            {suggestedProducts.length > 0 && (
              <div className="text-left border-t border-white/15 pt-2.5">
                <div className="text-[10px] font-extrabold text-white uppercase tracking-wider mb-2 px-1">
                  {isBn ? 'সাজেস্টেড পণ্যসমূহ' : 'Suggested Products'}
                </div>
                <div className="space-y-1">
                  {suggestedProducts.map((product) => {
                    const currentPrice = product.sale_price ?? product.regular_price;
                    const displayName = isBn ? product.name_bn || product.name : product.name;
                    const img = product.images?.[0]?.image_url || '/placeholder.png';
                    return (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        onClick={() => setIsSearchFocused(false)}
                        className="flex items-center gap-3 p-2 rounded-xl text-white hover:bg-white hover:text-black transition-colors group"
                      >
                        <img
                          src={img}
                          alt={displayName}
                          className="w-10 h-10 rounded-lg object-cover border border-white/20 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-white group-hover:text-black truncate transition-colors">
                            {displayName}
                          </div>
                          <div className="text-[10px] text-white/70 group-hover:text-neutral-600 transition-colors">
                            {product.brand?.name || 'Gadgets'}
                          </div>
                        </div>
                        <div className="text-xs font-black text-white group-hover:text-black shrink-0 transition-colors">
                          {formatPrice(currentPrice, settings.general.currency_symbol)}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )
      ) : (
        <div>
          <div className="mb-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-2 px-1">
              {isBn ? 'জনপ্রিয় অনুসন্ধান' : 'Trending Searches'}
            </div>
            <div className="flex flex-wrap gap-1.5 px-1">
              {['Smart Watch', 'Earbuds', 'Grinder', 'Power Bank', 'Headphones', 'Fast Charger'].map(
                (tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSearchQuery(tag);
                      searchInputRef.current?.focus();
                    }}
                    className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/15 border border-white/20 text-white hover:bg-white hover:text-black transition-colors"
                  >
                    {tag}
                  </button>
                )
              )}
            </div>
          </div>

          {suggestedProducts.length > 0 && (
            <div>
              <div className="px-1 py-1.5 text-[11px] font-extrabold text-white uppercase tracking-wider border-t border-white/15 mb-1.5 mt-2">
                {isBn ? 'জনপ্রিয় গ্যাজেটসমূহ' : 'Popular Picks'}
              </div>
              <div className="space-y-1">
                {suggestedProducts.map((product) => {
                  const currentPrice = product.sale_price ?? product.regular_price;
                  const displayName = isBn ? product.name_bn || product.name : product.name;
                  const img = product.images?.[0]?.image_url || '/placeholder.png';
                  return (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}`}
                      onClick={() => setIsSearchFocused(false)}
                      className="flex items-center gap-3 p-2 rounded-xl text-white hover:bg-white hover:text-black transition-colors group"
                    >
                      <img
                        src={img}
                        alt={displayName}
                        className="w-10 h-10 rounded-lg object-cover border border-white/20 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-white group-hover:text-black truncate transition-colors">
                          {displayName}
                        </div>
                        <div className="text-[10px] text-white/70 group-hover:text-neutral-600 transition-colors">
                          {product.brand?.name || 'Gadgets'}
                        </div>
                      </div>
                      <div className="text-xs font-black text-white group-hover:text-black shrink-0 transition-colors">
                        {formatPrice(currentPrice, settings.general.currency_symbol)}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* =====================================================================
          1. TEKZO TOP CENTER NOTCHED SEARCH BAR ONLY (Carves into Hero top!)
      ====================================================================== */}
      <div
        ref={searchWrapperRef}
        className={`fixed top-0 left-1/2 -translate-x-1/2 z-40 will-change-transform transition-[transform,opacity,width,max-width] lg:translate-y-0 lg:opacity-100 lg:pointer-events-auto ${
          isHomePage && !isScrolled
            ? 'w-[92%] max-w-[660px]'
            : 'w-[90%] max-w-[360px] sm:max-w-[400px] lg:max-w-[460px]'
        } ${
          shouldHideMobileChrome && !isSearchFocused && !isListening
            ? '-translate-y-[125%] opacity-0 pointer-events-none duration-300 ease-out'
            : 'translate-y-0 opacity-100 pointer-events-auto duration-200 ease-out'
        }`}
      >
        {isHomePage && !isScrolled ? (
          /* Exact Smooth S-Curve Flared Top Notch Carving Into Hero Banner */
          <div className="relative flex items-stretch w-full h-[54px]">
            {/* Left Smooth S-Curve Flared Shoulder */}
            <svg
              viewBox="0 0 50 54"
              aria-hidden="true"
              className="pointer-events-none w-[44px] sm:w-[50px] h-[54px] shrink-0 -mr-[1px] text-[#F6F6F7] dark:text-black"
              preserveAspectRatio="none"
            >
              <path
                d="M 0 0 L 50 0 L 50 54 C 24 54, 22 10, 0 10 Z"
                fill="currentColor"
              />
            </svg>

            {/* Center Flat Search Body Seamlessly Fused with Top Margin */}
            <div className="flex-1 h-[54px] bg-[#F6F6F7] dark:bg-black pt-[8px] px-1 sm:px-2 flex items-center min-w-0">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full gap-2">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  placeholder={isBn ? 'পণ্য খুঁজুন...' : 'Search for products...'}
                  className="w-full bg-transparent text-xs sm:text-[14px] font-medium text-neutral-900 dark:text-white placeholder:text-neutral-500 dark:placeholder:text-neutral-400 focus:outline-none py-1"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="p-1 text-neutral-400 hover:text-[#B91C1C] rounded-full transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  aria-label={isBn ? 'ভয়েস সার্চ' : 'Voice Search'}
                  title={isBn ? 'ভয়েস সার্চ' : 'Voice Search'}
                  className={`p-1.5 rounded-full transition-colors shrink-0 ${
                    isListening
                      ? 'bg-[#B91C1C] text-white animate-pulse'
                      : 'text-neutral-700 dark:text-neutral-300 hover:text-[#B91C1C] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-[18px] h-[18px]" />}
                </button>
              </form>
            </div>

            {/* Right Smooth S-Curve Flared Shoulder */}
            <svg
              viewBox="0 0 50 54"
              aria-hidden="true"
              className="pointer-events-none w-[44px] sm:w-[50px] h-[54px] shrink-0 -ml-[1px] text-[#F6F6F7] dark:text-black"
              preserveAspectRatio="none"
            >
              <path
                d="M 0 0 L 50 0 L 50 10 C 28 10, 26 54, 0 54 Z"
                fill="currentColor"
              />
            </svg>
          </div>
        ) : (
          /* Floating Rounded Liquid Glass Search Pill (On Scroll & Inner Pages) */
          <div className="relative flex items-center mt-2 rounded-full bg-white/95 dark:bg-neutral-950/95 backdrop-blur-2xl border border-neutral-200 dark:border-neutral-800 shadow-[0_8px_24px_rgba(0,0,0,0.08)] px-4 h-[40px] sm:h-[42px] transition-all duration-300">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full gap-2">
              <Search className="w-4 h-4 text-neutral-500 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                placeholder={isBn ? 'পণ্য খুঁজুন...' : 'Search for products...'}
                className="w-full bg-transparent text-xs sm:text-[13.5px] font-medium text-neutral-900 dark:text-white placeholder:text-neutral-500 dark:placeholder:text-neutral-400 focus:outline-none py-1"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="p-1 text-neutral-400 hover:text-[#B91C1C] rounded-full transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={handleVoiceSearch}
                aria-label={isBn ? 'ভয়েস সার্চ' : 'Voice Search'}
                title={isBn ? 'ভয়েস সার্চ' : 'Voice Search'}
                className={`p-1.5 rounded-full transition-colors shrink-0 ${
                  isListening
                    ? 'bg-[#B91C1C] text-white animate-pulse'
                    : 'text-neutral-700 dark:text-neutral-300 hover:text-[#B91C1C] hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </form>
          </div>
        )}

        {/* Live Search Results Dropdown (Obsidian Black Liquid Glass) */}
        {isSearchFocused && (
          <div className="mt-2 rounded-[22px] bg-black/80 backdrop-blur-2xl border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.45)] max-h-[70vh] overflow-y-auto no-scrollbar animate-in fade-in zoom-in-95 duration-150">
            {renderSearchDropdown()}
          </div>
        )}
      </div>

      {/* =====================================================================
          2. TEKZO SIGNATURE FLOATING BOTTOM DOCK (#002620) — DESKTOP & MOBILE
             Contains: Menus, Raised Center NS TechSphere Logo + Home,
                       Profile, Wishlist, Cart & All Upward Mega-Popups!
      ====================================================================== */}
      <div
        ref={dockWrapperRef}
        onMouseLeave={scheduleCloseHoverMenu}
        onMouseEnter={cancelCloseHoverMenu}
        className={`fixed bottom-[3px] sm:bottom-1.5 lg:bottom-3 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-[1040px] will-change-transform transition-[transform,opacity] lg:translate-y-0 lg:opacity-100 lg:pointer-events-auto ${
          shouldHideMobileChrome
            ? 'translate-y-[125%] opacity-0 pointer-events-none duration-300 ease-out'
            : 'translate-y-0 opacity-100 pointer-events-auto duration-200 ease-out'
        }`}
      >
        {/* Soft Backdrop only for Mobile Drawer */}
        {activeMenu === 'mobile-menu' && (
          <div
            className="lg:hidden fixed inset-0 bg-black/35 backdrop-blur-[2px] -z-10 animate-in fade-in duration-150"
            onClick={() => setActiveMenu(null)}
          />
        )}

        {/* ==================== UPWARD HOVER & CLICK MEGA-PANELS ==================== */}

        {/* A. Categories Full-Width Visual Grid Mega-Popup (Clean Main Categories Grid Only — Subcategories open in Center Popup!) */}
        {activeMenu === 'categories' && (
          <div
            onMouseEnter={cancelCloseHoverMenu}
            onMouseLeave={scheduleCloseHoverMenu}
            className="absolute bottom-full left-0 right-0 pb-3.5 animate-in fade-in slide-in-from-bottom-2 duration-200"
          >
            <div className="w-full max-h-[68vh] overflow-y-auto no-scrollbar rounded-[28px] lg:rounded-[34px] bg-white/95 dark:bg-neutral-950/95 backdrop-blur-2xl border border-slate-200/80 dark:border-neutral-800 shadow-[0_24px_65px_rgba(0,0,0,0.22)] p-4 sm:p-6 xl:p-7">
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-9 gap-2.5 sm:gap-3.5">
                {categoriesList.map((cat) => {
                  const isFocused = popupCategory?.id === cat.id;
                  const subCount = (cat.subcategories || []).filter(
                    (s) => s.is_active !== false
                  ).length;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        if (subCount > 0) {
                          openCategoryPopupNow(cat);
                        } else {
                          setActiveMenu(null);
                          setPopupCategory(null);
                          router.push(`/category/${cat.slug}`);
                        }
                      }}
                      className={`group flex flex-col items-center text-center gap-2 p-2 rounded-2xl transition-all duration-200 cursor-pointer ${
                        isFocused
                          ? 'bg-neutral-100 dark:bg-neutral-900 ring-1 ring-black/15 dark:ring-white/20'
                          : 'hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70'
                      }`}
                    >
                      <div className="w-12 h-12 xl:w-14 xl:h-14 rounded-xl overflow-hidden bg-[#F4F5F6] dark:bg-neutral-900 border border-slate-200/60 dark:border-neutral-800 p-1 flex items-center justify-center shadow-xs group-hover:shadow-md group-hover:-translate-y-0.5 transition-all duration-200">
                        <img
                          src={cat.image_url || '/placeholder.png'}
                          alt={cat.name}
                          className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <span
                        className={`text-[11px] sm:text-[12px] font-bold leading-snug line-clamp-2 transition-colors ${
                          isFocused
                            ? 'text-[#B91C1C] dark:text-[#F87171]'
                            : 'text-slate-800 dark:text-neutral-100 group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171]'
                        }`}
                      >
                        {isBn && cat.name_bn ? cat.name_bn : cat.name}
                      </span>
                      {subCount > 0 && (
                        <span className="text-[9.5px] font-semibold text-neutral-400 -mt-1.5">
                          {isBn ? `${subCount} সাব-ক্যাটাগরি` : `${subCount} sub`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* B. Brands Full-Width Tekzo Visual Showcase Mega-Popup */}
        {activeMenu === 'brands' && (
          <div
            onMouseEnter={cancelCloseHoverMenu}
            onMouseLeave={scheduleCloseHoverMenu}
            className="absolute bottom-full left-0 right-0 pb-3.5 animate-in fade-in slide-in-from-bottom-2 duration-200"
          >
            <div className="w-full max-h-[60vh] overflow-y-auto no-scrollbar rounded-[28px] lg:rounded-[34px] bg-white/95 dark:bg-neutral-950/95 backdrop-blur-2xl border border-slate-200/80 dark:border-teal-500/20 shadow-[0_24px_65px_rgba(0,25,20,0.22)] p-6 sm:p-8 xl:p-10">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 sm:gap-7">
                {brandsList.map((brand) => (
                  <Link
                    key={brand.id}
                    href={`/brand/${brand.slug}`}
                    onClick={() => setActiveMenu(null)}
                    className="group flex flex-col items-center justify-center min-h-[76px] px-4 py-4 rounded-2xl hover:bg-[#EFF4F4] dark:hover:bg-neutral-800/70 border border-transparent hover:border-[#B91C1C]/35 transition-all duration-200"
                  >
                    {brand.logo_url ? (
                      <img
                        src={brand.logo_url}
                        alt={brand.name}
                        className="max-h-10 max-w-[130px] object-contain group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <span className="text-base sm:text-lg font-black tracking-wider uppercase text-slate-800 dark:text-white group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] transition-colors text-center">
                        {brand.name}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* C. Collections Upward Hover Popup */}
        {activeMenu === 'collections' && (
          <div
            onMouseEnter={cancelCloseHoverMenu}
            onMouseLeave={scheduleCloseHoverMenu}
            className="absolute bottom-full right-32 pb-3.5 animate-in fade-in slide-in-from-bottom-2 duration-200"
          >
            <div className="w-60 rounded-[24px] bg-white/95 dark:bg-neutral-950/95 backdrop-blur-2xl border border-neutral-200 dark:border-neutral-800 shadow-[0_20px_50px_rgba(0,0,0,0.2)] p-2.5 space-y-1">
              <Link
                href="/new-arrivals"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <Layers className="w-4 h-4 text-black dark:text-white" />
                <span>{isBn ? 'নতুন গ্যাজেট' : 'New Arrivals'}</span>
              </Link>
              <Link
                href="/best-sellers"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <Tag className="w-4 h-4 text-black dark:text-white" />
                <span>{isBn ? 'সেরা বিক্রিত পণ্য' : 'Best Sellers'}</span>
              </Link>
              <Link
                href="/deals"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <Gift className="w-4 h-4 text-black dark:text-white" />
                <span>{isBn ? 'ডিলস ও ডিসকাউন্ট' : 'Deals & Discounts'}</span>
              </Link>
            </div>
          </div>
        )}

        {/* D. Discovery / Support Upward Hover Popup */}
        {activeMenu === 'discovery' && (
          <div
            onMouseEnter={cancelCloseHoverMenu}
            onMouseLeave={scheduleCloseHoverMenu}
            className="absolute bottom-full right-14 pb-3.5 animate-in fade-in slide-in-from-bottom-2 duration-200"
          >
            <div className="w-64 rounded-[24px] bg-white/95 dark:bg-neutral-950/95 backdrop-blur-2xl border border-neutral-200 dark:border-neutral-800 shadow-[0_20px_50px_rgba(0,0,0,0.2)] p-2.5 space-y-1">
              <Link
                href="/about-us"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <Info className="w-4 h-4 text-black dark:text-white" />
                <span>{isBn ? 'আমাদের সম্পর্কে' : 'About NS TechSphere'}</span>
              </Link>
              <Link
                href="/contact"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <Phone className="w-4 h-4 text-black dark:text-white" />
                <span>{isBn ? 'যোগাযোগ ও সাপোর্ট' : 'Contact & Support'}</span>
              </Link>
              <Link
                href="/shipping-policy"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-black dark:text-white" />
                <span>{isBn ? 'ডেলিভারি নীতিমালা' : 'Delivery Policy'}</span>
              </Link>
              <Link
                href="/return-policy"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-black dark:text-white" />
                <span>{isBn ? 'রিটার্ন ও ওয়ারেন্টি' : 'Return & Warranty'}</span>
              </Link>
            </div>
          </div>
        )}

        {/* E. Profile Upward Hover/Click Popup (Includes Login/Register, Customer Info, Track Order, Theme & Language!) */}
        {activeMenu === 'profile' && (
          <div
            onMouseEnter={cancelCloseHoverMenu}
            onMouseLeave={scheduleCloseHoverMenu}
            className="absolute bottom-full right-0 sm:right-2 pb-3.5 animate-in fade-in slide-in-from-bottom-2 duration-200"
          >
            <div className="w-72 rounded-[24px] bg-white/95 dark:bg-neutral-950/95 backdrop-blur-2xl border border-neutral-200 dark:border-neutral-800 shadow-[0_20px_50px_rgba(0,0,0,0.2)] py-3">
              {/* Header: Logged-in customer info OR Brand + Login/Register CTA */}
              {customer ? (
                <div className="px-4 pb-2.5 mb-1 border-b border-neutral-100 dark:border-neutral-800 flex items-center gap-2.5">
                  <div className="relative w-9 h-9 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center text-xs font-black shrink-0 uppercase">
                    <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                      {customer.avatar_url ? (
                        <img
                          src={customer.avatar_url}
                          alt={customer.full_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{(customer.first_name?.[0] || 'U') + (customer.last_name?.[0] || '')}</span>
                      )}
                    </div>
                    <span
                      title="Active"
                      className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-neutral-950"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black text-neutral-950 dark:text-white truncate">
                      {customer.full_name}
                    </div>
                    <div className="text-[10.5px] text-neutral-500 font-medium truncate">
                      {customer.phone || customer.email}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-4 pb-3 mb-1 border-b border-neutral-100 dark:border-neutral-800 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full overflow-hidden ring-1 ring-neutral-300 dark:ring-neutral-700 shrink-0">
                      <Image src={logoUrl} alt={brandName} width={32} height={32} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-neutral-950 dark:text-white truncate">{brandName}</div>
                      <div className="text-[10px] text-neutral-500 font-bold">
                        {isBn ? 'কাস্টমার প্রোফাইল' : 'Customer Profile'}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Link
                      href="/account?mode=login"
                      onClick={() => setActiveMenu(null)}
                      className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-xs font-extrabold transition-colors"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{isBn ? 'লগইন' : 'Login'}</span>
                    </Link>
                    <Link
                      href="/account?mode=register"
                      onClick={() => setActiveMenu(null)}
                      className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white hover:border-black dark:hover:border-white text-xs font-extrabold transition-colors"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>{isBn ? 'সাইন আপ' : 'Sign Up'}</span>
                    </Link>
                  </div>
                </div>
              )}

              <Link
                href="/account"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <User className="w-4 h-4 text-black dark:text-white" />
                <span>{customer ? (isBn ? 'আমার প্রোফাইল' : 'My Profile') : t.myAccount}</span>
              </Link>
              <Link
                href={customer ? '/account?tab=orders' : '/account/orders'}
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <Package className="w-4 h-4 text-black dark:text-white" />
                <span>{t.myOrders}</span>
              </Link>
              {customer && (
                <Link
                  href="/account?tab=activity"
                  onClick={() => setActiveMenu(null)}
                  className="flex items-center gap-3 px-4 py-2.5 text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
                >
                  <History className="w-4 h-4 text-black dark:text-white" />
                  <span>{isBn ? 'অ্যাকাউন্ট হিস্ট্রি' : 'Account History'}</span>
                </Link>
              )}
              <Link
                href="/track-order"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <Truck className="w-4 h-4 text-black dark:text-white" />
                <span>{isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track My Order'}</span>
              </Link>
              <Link
                href="/account/wishlist"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <Heart className="w-4 h-4 text-black dark:text-white" />
                <span>
                  {t.wishlist} ({wishlist.length})
                </span>
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setActiveMenu(null)}
                className="flex lg:hidden items-center gap-3 px-4 py-2.5 text-xs font-bold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#B91C1C] transition-colors"
              >
                <Phone className="w-4 h-4 text-black dark:text-white" />
                <span>WhatsApp ({rawNumber})</span>
              </a>

              {customer && (
                <button
                  type="button"
                  onClick={async () => {
                    setActiveMenu(null);
                    await logoutCustomer();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#B91C1C] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isBn ? 'লগআউট করুন' : 'Logout'}</span>
                </button>
              )}

              <div className="my-2 border-t border-neutral-100 dark:border-neutral-800" />
              <div className="px-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  aria-label="Toggle Theme"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:text-[#B91C1C] text-xs font-bold transition-colors"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span>{theme === 'dark' ? t.lightMode : t.darkMode}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                  title="Change Language"
                  aria-label="Toggle Language"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-xs font-extrabold shadow-xs transition-all"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'বাংলা' : 'ENG'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* F. Mobile Full Upward Navigation Drawer (< lg — Clean Pills with ZERO Side Arrow Icons) */}
        {activeMenu === 'mobile-menu' && (
          <div className="lg:hidden absolute bottom-full left-0 right-0 mb-3 max-h-[72vh] overflow-y-auto no-scrollbar rounded-[26px] bg-white/95 dark:bg-neutral-950/95 backdrop-blur-2xl border border-teal-900/15 dark:border-teal-500/20 shadow-[0_20px_55px_rgba(0,38,32,0.32)] p-4 space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-200">
            {/* Brand Header inside Drawer */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
              <Link
                href="/"
                onClick={() => setActiveMenu(null)}
                className="flex items-center gap-2.5"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-[#0e7a80]/40 shrink-0">
                  <Image src={logoUrl} alt={brandName} width={40} height={40} className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="text-sm font-black text-slate-900 dark:text-white leading-none">
                    {brandName}
                  </div>
                  <div className="text-[10px] font-semibold text-neutral-900 dark:text-white mt-0.5">
                    {isBn ? 'প্রযুক্তির বিশ্ব এক্সপ্লোর করুন' : 'Explore the World of Technology'}
                  </div>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setActiveMenu(null)}
                className="p-2 rounded-full bg-[#EFF4F4] dark:bg-neutral-800 text-slate-600 dark:text-neutral-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Clean Primary Links (NO side arrow icons on mobile!) */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { href: '/products', label: isBn ? 'সকল পণ্য (শপ)' : 'All Products' },
                { href: '/deals', label: isBn ? 'অফার ও ডিসকাউন্ট' : 'Offers & Deals' },
                { href: '/new-arrivals', label: isBn ? 'নতুন গ্যাজেট' : 'New Arrivals' },
                { href: '/best-sellers', label: isBn ? 'সেরা পণ্য' : 'Best Sellers' },
                { href: '/category', label: isBn ? 'সকল ক্যাটাগরি' : 'All Categories' },
                { href: '/track-order', label: isBn ? 'অর্ডার ট্র্যাক' : 'Track Order' },
                { href: '/contact', label: isBn ? 'যোগাযোগ' : 'Contact Us' },
                { href: '/about-us', label: isBn ? 'আমাদের সম্পর্কে' : 'About Us' },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setActiveMenu(null)}
                  className={`flex items-center justify-center text-center px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    pathname === item.href
                      ? 'bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white shadow-xs'
                      : 'bg-neutral-100 dark:bg-neutral-900 text-slate-800 dark:text-neutral-200 hover:text-[#B91C1C]'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                </Link>
              ))}
            </div>

            {/* Quick Categories Grid (All Categories — Tapping opens Centered Subcategories Popup!) */}
            {categoriesList.length > 0 && (
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-neutral-900 dark:text-white mb-2">
                  {isBn ? 'সকল ক্যাটাগরি' : 'All Categories'}
                </div>
                <div className="grid grid-cols-4 gap-2 max-h-56 overflow-y-auto no-scrollbar">
                  {categoriesList.map((cat) => {
                    const subCount = (cat.subcategories || []).filter(
                      (s) => s.is_active !== false
                    ).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          if (subCount > 0) {
                            openCategoryPopupNow(cat);
                          } else {
                            setActiveMenu(null);
                            router.push(`/category/${cat.slug}`);
                          }
                        }}
                        className="flex flex-col items-center text-center gap-1.5 p-2 rounded-2xl bg-[#F4F5F6] dark:bg-neutral-900 border border-slate-200/70 dark:border-neutral-800 hover:border-[#B91C1C]/50 transition-colors"
                      >
                        <img
                          src={cat.image_url || '/placeholder.png'}
                          alt={cat.name}
                          className="w-10 h-10 rounded-xl object-cover"
                        />
                        <span className="text-[10px] font-bold text-slate-700 dark:text-neutral-200 leading-tight line-clamp-2">
                          {isBn && cat.name_bn ? cat.name_bn : cat.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Brands Strip (Zero Arrows) */}
            {brandsList.length > 0 && (
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-neutral-900 dark:text-white mb-2">
                  {isBn ? 'জনপ্রিয় ব্র্যান্ড' : 'Popular Brands'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {brandsList.slice(0, 8).map((brand) => (
                    <Link
                      key={brand.id}
                      href={`/brand/${brand.slug}`}
                      onClick={() => setActiveMenu(null)}
                      className="px-3 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-slate-200/70 dark:border-neutral-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-800 dark:text-neutral-200"
                    >
                      {brand.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Theme + Language Footer */}
            <div className="pt-2 border-t border-slate-100 dark:border-neutral-800 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#EFF4F4] dark:bg-neutral-800 text-xs font-bold text-slate-800 dark:text-white"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? t.lightMode : t.darkMode}</span>
              </button>
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-xs font-extrabold"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== DESKTOP FLOATING LIQUID GLASS BOTTOM DOCK (lg+) ==================== */}
        <nav
          aria-label="Main Bottom Navigation"
          className="hidden lg:flex items-center justify-between text-white h-[52px] px-3 xl:px-4 relative"
        >
          {/* Soft Ambient Floating Shadow Layer (Separate sibling so backdrop-filter stays unisolated!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-2 -bottom-1 rounded-full bg-black/35 blur-xl"
          />

          {/* Unified Black Liquid Glass Background Layer with Real Concave Transparent Center Cutout */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full overflow-hidden liquid-glass-dock-surface liquid-glass-dock-desktop"
          >
            {/* Soft Neutral Specular Liquid Glass Sheen Sweep */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(120deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 34%, transparent 58%, rgba(255,255,255,0.12) 100%)',
              }}
            />
          </div>

          {/* Luminous Glass Specular Rim Highlight Tracing the Center Concave Curve */}
          <svg
            aria-hidden="true"
            viewBox="0 0 248 52"
            width="248"
            height="52"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[248px] h-[52px]"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="dockGlassRimDesktop" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
                <stop offset="30%" stopColor="rgba(255,255,255,0.55)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.75)" />
                <stop offset="70%" stopColor="rgba(255,255,255,0.55)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.34)" />
              </linearGradient>
            </defs>
            <path
              d="M 0 0.75 L 8 0.75 C 30 0.75, 36 29.5, 60 29.5 L 188 29.5 C 212 29.5, 218 0.75, 240 0.75 L 248 0.75"
              fill="none"
              stroke="url(#dockGlassRimDesktop)"
              strokeWidth="1.3"
            />
          </svg>

          {/* Left Menu Group: Hover-to-Open Mega Menus + Direct Links */}
          <div className="relative z-10 flex items-center justify-evenly flex-1 min-w-0 pr-1.5">
            <button
              type="button"
              onMouseEnter={() => openHoverMenu('categories')}
              onClick={() => toggleDockMenu('categories')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[13.5px] font-bold whitespace-nowrap transition-colors ${
                activeMenu === 'categories'
                  ? 'text-[#EF4444]'
                  : pathname.startsWith('/category')
                  ? 'text-white'
                  : 'text-white/90 hover:text-[#EF4444]'
              }`}
            >
              <span>{isBn ? 'ক্যাটাগরি' : 'Categories'}</span>
              <ChevronUp
                className={`w-4 h-4 transition-transform duration-200 ${
                  activeMenu === 'categories' ? 'rotate-180 text-[#EF4444]' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onMouseEnter={() => openHoverMenu('brands')}
              onClick={() => toggleDockMenu('brands')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[13.5px] font-bold whitespace-nowrap transition-colors ${
                activeMenu === 'brands'
                  ? 'text-[#EF4444]'
                  : pathname.startsWith('/brand')
                  ? 'text-white'
                  : 'text-white/90 hover:text-[#EF4444]'
              }`}
            >
              <span>{isBn ? 'ব্র্যান্ড' : 'Brands'}</span>
              <ChevronUp
                className={`w-4 h-4 transition-transform duration-200 ${
                  activeMenu === 'brands' ? 'rotate-180 text-[#EF4444]' : ''
                }`}
              />
            </button>

            <Link
              href="/products"
              onMouseEnter={() => openHoverMenu(null)}
              className={`px-2 py-1 rounded-full text-[13.5px] font-bold whitespace-nowrap transition-colors ${
                pathname === '/products'
                  ? 'text-white'
                  : 'text-white/90 hover:text-[#EF4444]'
              }`}
            >
              {isBn ? 'শপ' : 'Shop'}
            </Link>

            <Link
              href="/deals"
              onMouseEnter={() => openHoverMenu(null)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[13.5px] font-bold whitespace-nowrap transition-colors ${
                pathname === '/deals'
                  ? 'text-[#EF4444]'
                  : 'text-white/90 hover:text-[#EF4444]'
              }`}
            >
              <span>{isBn ? 'অফার' : 'Offers'}</span>
              <Gift className="w-4 h-4 text-white/90 shrink-0" />
            </Link>
          </div>

          {/* Center Signature Floating Pill Nestled Inside the Transparent Concave Cradle */}
          <Link
            href="/"
            onMouseEnter={() => openHoverMenu(null)}
            onClick={() => setActiveMenu(null)}
            className="group relative z-10 w-[206px] h-full shrink-0 flex flex-col items-center justify-end pb-[4px] focus:outline-none"
            aria-label={`${brandName} Home`}
          >
            {/* Floating Liquid Glass Brand Pill suspended cleanly inside the curved cutout */}
            <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 h-[31px] px-3 rounded-full liquid-glass-brand-pill flex items-center justify-center gap-1.5 group-hover:scale-105 transition-transform duration-200">
              <div className="w-5 h-5 rounded-full overflow-hidden bg-white shrink-0 ring-1 ring-white/30">
                <Image
                  src={logoUrl}
                  alt={brandName}
                  width={28}
                  height={28}
                  className="w-full h-full object-cover"
                  priority
                />
              </div>
              <span className="text-[12.5px] font-black tracking-tight uppercase whitespace-nowrap leading-none text-black dark:text-white">
                NS TechSphere
              </span>
            </div>

            {/* Clean Home Label seated directly beneath the curved dip */}
            <span
              className={`text-[12px] font-bold tracking-wide leading-none transition-colors ${
                pathname === '/' ? 'text-white' : 'text-white/80 group-hover:text-white'
              }`}
            >
              {isBn ? 'হোম' : 'Home'}
            </span>
          </Link>

          {/* Right Menu Group: Hover-to-Open Menus + Utility Icons */}
          <div className="relative z-10 flex items-center justify-evenly flex-1 min-w-0 pl-1.5">
            <button
              type="button"
              onMouseEnter={() => openHoverMenu('collections')}
              onClick={() => toggleDockMenu('collections')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[13.5px] font-bold whitespace-nowrap transition-colors ${
                activeMenu === 'collections'
                  ? 'text-[#EF4444]'
                  : pathname === '/new-arrivals' || pathname === '/best-sellers'
                  ? 'text-white'
                  : 'text-white/90 hover:text-[#EF4444]'
              }`}
            >
              <span>{isBn ? 'কালেকশন' : 'Collections'}</span>
              <ChevronUp
                className={`w-4 h-4 transition-transform duration-200 ${
                  activeMenu === 'collections' ? 'rotate-180 text-[#EF4444]' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onMouseEnter={() => openHoverMenu('discovery')}
              onClick={() => toggleDockMenu('discovery')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[13.5px] font-bold whitespace-nowrap transition-colors ${
                activeMenu === 'discovery'
                  ? 'text-[#EF4444]'
                  : 'text-white/90 hover:text-[#EF4444]'
              }`}
            >
              <span>{isBn ? 'সাপোর্ট' : 'Discovery'}</span>
              <ChevronUp
                className={`w-4 h-4 transition-transform duration-200 ${
                  activeMenu === 'discovery' ? 'rotate-180 text-[#EF4444]' : ''
                }`}
              />
            </button>

            {/* Right Utility Icons (Profile Hover/Click, Wishlist with White Pill Count, Cart with White Pill Count) */}
            <div className="flex items-center gap-2 xl:gap-3 shrink-0">
              {/* Profile Trigger */}
              <button
                type="button"
                onMouseEnter={() => openHoverMenu('profile')}
                onClick={() => toggleDockMenu('profile')}
                aria-label="Customer Profile"
                className={`relative p-1.5 rounded-full transition-colors ${
                  activeMenu === 'profile'
                    ? 'bg-white/15 text-[#EF4444]'
                    : 'text-white/90 hover:text-[#EF4444] hover:bg-white/10'
                }`}
              >
                {customer?.avatar_url ? (
                  <img
                    src={customer.avatar_url}
                    alt={customer.full_name}
                    className="w-6 h-6 rounded-full object-cover ring-1 ring-white/40"
                  />
                ) : (
                  <User className="w-5 h-5 stroke-[1.8]" />
                )}
                {customer && (
                  <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-black" />
                )}
              </button>

              {/* Wishlist Link with Tekzo White Circular Counter */}
              <Link
                href="/account/wishlist"
                aria-label="Wishlist"
                className="relative p-1.5 rounded-full text-white/90 hover:text-[#EF4444] hover:bg-white/10 transition-colors"
              >
                <Heart className="w-5 h-5 stroke-[1.8]" />
                <span className="absolute -bottom-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-white text-[#002620] text-[10px] font-black flex items-center justify-center shadow-sm">
                  {wishlist.length}
                </span>
              </Link>

              {/* Cart Drawer Trigger with Tekzo White Circular Counter */}
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null);
                  setIsCartDrawerOpen(true);
                }}
                aria-label="Shopping Cart"
                className="relative p-1.5 rounded-full text-white/90 hover:text-[#EF4444] hover:bg-white/10 transition-colors"
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
                <span className="absolute -bottom-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-white text-[#002620] text-[10px] font-black flex items-center justify-center shadow-sm">
                  {totalCartItems}
                </span>
              </button>
            </div>
          </div>
        </nav>

        {/* ==================== MOBILE / TABLET FLOATING LIQUID GLASS BOTTOM DOCK (< lg) ==================== */}
        <nav
          aria-label="Mobile Bottom Navigation"
          className="lg:hidden grid grid-cols-5 items-center justify-items-center text-white h-[54px] px-1.5 relative"
        >
          {/* Soft Ambient Mobile Floating Shadow Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-2 -bottom-1 rounded-full bg-black/35 blur-xl"
          />

          {/* Unified Mobile Black Liquid Glass Background with Transparent Concave Center Cutout */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full overflow-hidden liquid-glass-dock-surface liquid-glass-dock-mobile"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(120deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 36%, transparent 60%, rgba(255,255,255,0.12) 100%)',
              }}
            />
          </div>

          {/* Luminous Glass Specular Rim Highlight Tracing Mobile Center Concave Curve */}
          <svg
            aria-hidden="true"
            viewBox="0 0 124 54"
            width="124"
            height="54"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[124px] h-[54px]"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="dockGlassRimMobile" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.75)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.34)" />
              </linearGradient>
            </defs>
            <path
              d="M 0 0.75 L 6 0.75 C 24 0.75, 26 29.5, 45 29.5 L 79 29.5 C 98 29.5, 100 0.75, 118 0.75 L 124 0.75"
              fill="none"
              stroke="url(#dockGlassRimMobile)"
              strokeWidth="1.25"
            />
          </svg>

          {/* 1. Menu Drawer Trigger */}
          <button
            type="button"
            onClick={() => toggleDockMenu('mobile-menu')}
            aria-label="Open Menu"
            className="relative z-10 flex flex-col items-center justify-center w-full py-0.5 focus:outline-none"
          >
            {activeMenu === 'mobile-menu' ? (
              <X className="w-4.5 h-4.5 text-white/90" />
            ) : (
              <Menu className="w-4.5 h-4.5 text-white/90" />
            )}
            <span
              className={`text-[11px] leading-tight mt-0.5 font-bold ${
                activeMenu === 'mobile-menu' ? 'text-white/90' : 'text-white/90'
              }`}
            >
              {isBn ? 'মেনু' : 'Menu'}
            </span>
          </button>

          {/* 2. Shop Link */}
          <Link
            href="/products"
            aria-label="Browse Shop"
            className="relative z-10 flex flex-col items-center justify-center w-full py-0.5 focus:outline-none"
          >
            <LayoutGrid
              className={`w-4.5 h-4.5 ${
                pathname === '/products' ? 'text-white' : 'text-white/90'
              }`}
            />
            <span
              className={`text-[11px] leading-tight mt-0.5 font-bold ${
                pathname === '/products' ? 'text-white' : 'text-white/90'
              }`}
            >
              {isBn ? 'শপ' : 'Shop'}
            </span>
          </Link>

          {/* 3. Center Floating NS Pill Nestled Inside Mobile Concave Cradle */}
          <Link
            href="/"
            onClick={() => setActiveMenu(null)}
            aria-label={`${brandName} Home`}
            className="relative z-10 h-full w-full flex flex-col items-center justify-end pb-[4px] focus:outline-none"
          >
            <div className="absolute -top-[6px] left-1/2 -translate-x-1/2 h-[30px] px-2.5 rounded-full liquid-glass-brand-pill flex items-center justify-center gap-1.5">
              <div className="w-5 h-5 rounded-full overflow-hidden bg-white shrink-0 ring-1 ring-white/30">
                <Image
                  src={logoUrl}
                  alt={brandName}
                  width={28}
                  height={28}
                  className="w-full h-full object-cover"
                  priority
                />
              </div>
              <span className="text-[11px] font-black tracking-tight uppercase leading-none text-black dark:text-white">
                NS
              </span>
            </div>
            <span
              className={`text-[11px] leading-none font-bold ${
                pathname === '/' ? 'text-white' : 'text-white/85'
              }`}
            >
              {isBn ? 'হোম' : 'Home'}
            </span>
          </Link>

          {/* 4. Cart Drawer Trigger with White Count Pill */}
          <button
            type="button"
            onClick={() => {
              setActiveMenu(null);
              setIsCartDrawerOpen(true);
            }}
            aria-label="Shopping Cart"
            className="relative z-10 flex flex-col items-center justify-center w-full py-0.5 focus:outline-none"
          >
            <div className="relative">
              <ShoppingBag className="w-4.5 h-4.5 text-white/90" />
              <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-white text-[#002620] text-[9px] font-black flex items-center justify-center shadow-sm">
                {totalCartItems}
              </span>
            </div>
            <span className="text-[11px] leading-tight mt-0.5 font-bold text-white/90">
              {isBn ? 'কার্ট' : 'Cart'}
            </span>
          </button>

          {/* 5. Profile / Account Popup Trigger */}
          <button
            type="button"
            onClick={() => toggleDockMenu('profile')}
            aria-label="Customer Profile"
            className="relative z-10 flex flex-col items-center justify-center w-full py-0.5 focus:outline-none"
          >
            <div className="relative">
              {customer?.avatar_url ? (
                <img
                  src={customer.avatar_url}
                  alt={customer.full_name}
                  className="w-5 h-5 rounded-full object-cover ring-1 ring-white/50"
                />
              ) : (
                <User
                  className={`w-4.5 h-4.5 ${
                    activeMenu === 'profile' ? 'text-white' : 'text-white/90'
                  }`}
                />
              )}
              {customer ? (
                <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-black" />
              ) : wishlist.length > 0 ? (
                <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#e55a40] ring-1 ring-black" />
              ) : null}
            </div>
            <span
              className={`text-[11px] leading-tight mt-0.5 font-bold ${
                activeMenu === 'profile' ? 'text-white' : 'text-white/90'
              }`}
            >
              {isBn ? 'প্রোফাইল' : 'Profile'}
            </span>
          </button>
        </nav>
      </div>

      {/* =====================================================================
          3. CENTERED FLOATING SUBCATEGORIES & SUB-SUBCATEGORIES POPUP MODAL
             Opens smoothly in the exact center/middle of the screen for EVERY
             category so ALL subcategories & 3rd-level items are 100% visible!
      ====================================================================== */}
      {popupCategory && (() => {
        const activeSubs = (popupCategory.subcategories || []).filter(
          (s) => s.is_active !== false
        );
        const activeSub =
          activeSubs.find((s) => s.id === hoveredSubCategoryId) || null;
        const activeSubSubs = (activeSub?.subcategories || []).filter(
          (ss) => ss.is_active !== false
        );

        return (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-black/45 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setPopupCategory(null);
                setHoveredSubCategoryId(null);
              }
            }}
          >
            <div
              ref={categoryPopupRef}
              onMouseEnter={cancelCloseHoverMenu}
              className="w-full max-w-4xl max-h-[82vh] flex flex-col rounded-[28px] sm:rounded-[34px] bg-white/95 dark:bg-neutral-950/95 backdrop-blur-2xl border border-neutral-200/85 dark:border-neutral-800 shadow-[0_32px_90px_rgba(0,0,0,0.35)] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            >
              {/* Centered Popup Header */}
              <div className="px-4 sm:px-7 py-3.5 sm:py-4 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-3 shrink-0 bg-neutral-50/70 dark:bg-neutral-900/50">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setPopupCategory(null);
                      setHoveredSubCategoryId(null);
                    }}
                    title={isBn ? 'সকল ক্যাটাগরিতে ফিরুন' : 'Back to Categories'}
                    aria-label={isBn ? 'সকল ক্যাটাগরিতে ফিরুন' : 'Back to Categories'}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-black dark:text-white hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-all shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl overflow-hidden bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 p-0.5 shrink-0">
                    <img
                      src={popupCategory.image_url || '/placeholder.png'}
                      alt={popupCategory.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-lg font-black text-black dark:text-white truncate leading-tight">
                      {isBn && popupCategory.name_bn
                        ? popupCategory.name_bn
                        : popupCategory.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                      {isBn
                        ? `${activeSubs.length}টি সাব-ক্যাটাগরি`
                        : `${activeSubs.length} Subcategories`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/category/${popupCategory.slug}`}
                    onClick={() => {
                      setPopupCategory(null);
                      setHoveredSubCategoryId(null);
                      setActiveMenu(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-[11px] sm:text-xs font-extrabold transition-all shadow-xs whitespace-nowrap"
                  >
                    <span className="hidden sm:inline">
                      {isBn
                        ? `সকল ${popupCategory.name_bn || popupCategory.name} দেখুন`
                        : `Show All ${popupCategory.name}`}
                    </span>
                    <span className="sm:hidden">{isBn ? 'সব দেখুন' : 'View All'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setPopupCategory(null);
                      setHoveredSubCategoryId(null);
                      setActiveMenu(null);
                    }}
                    aria-label="Close"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Centered Popup Body: ALL Subcategories Visible + 3rd-Level Sub-Subcategories */}
              <div className="p-4 sm:p-7 overflow-y-auto no-scrollbar space-y-5">
                <div className="flex flex-wrap gap-2">
                  {activeSubs.map((sub) => {
                    const hasLevel3 =
                      (sub.subcategories || []).filter((ss) => ss.is_active !== false)
                        .length > 0;
                    const isSubFocused = activeSub?.id === sub.id;

                    return (
                      <Link
                        key={sub.id}
                        href={`/category/${sub.slug}`}
                        onClick={(e) => {
                          if (hasLevel3) {
                            e.preventDefault();
                            setHoveredSubCategoryId((prev) =>
                              prev === sub.id ? null : sub.id
                            );
                            return;
                          }
                          setPopupCategory(null);
                          setHoveredSubCategoryId(null);
                          setActiveMenu(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full border text-xs sm:text-[13px] font-bold transition-all ${
                          isSubFocused
                            ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-sm'
                            : 'bg-[#F3F4F8] dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white'
                        }`}
                      >
                        <span>{isBn && sub.name_bn ? sub.name_bn : sub.name}</span>
                        {hasLevel3 && (
                          <span
                            className={`text-[11px] leading-none transition-transform duration-150 ${
                              isSubFocused
                                ? 'rotate-90 text-[#F87171] dark:text-[#B91C1C]'
                                : 'text-[#B91C1C] dark:text-[#F87171]'
                            }`}
                          >
                            ▸
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>

                {/* Level 3: Sub-Subcategories Expanded Clearly Inside Center Popup */}
                {activeSub && activeSubSubs.length > 0 && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F5F8] dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 space-y-3 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-200/80 dark:border-neutral-800">
                      <span className="text-xs sm:text-sm font-black text-black dark:text-white">
                        {isBn && activeSub.name_bn ? activeSub.name_bn : activeSub.name}
                        <span className="text-neutral-400 font-semibold ml-1.5 text-xs">
                          ({activeSubSubs.length})
                        </span>
                      </span>
                      <Link
                        href={`/category/${activeSub.slug}`}
                        onClick={() => {
                          setPopupCategory(null);
                          setHoveredSubCategoryId(null);
                          setActiveMenu(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#B91C1C] dark:text-[#F87171] hover:underline"
                      >
                        <span>
                          {isBn
                            ? `সকল ${activeSub.name_bn || activeSub.name} দেখুন`
                            : `All ${activeSub.name}`}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeSubSubs.map((subSub) => (
                        <Link
                          key={subSub.id}
                          href={`/category/${subSub.slug}`}
                          onClick={() => {
                            setPopupCategory(null);
                            setHoveredSubCategoryId(null);
                            setActiveMenu(null);
                          }}
                          className="px-3 py-1.5 rounded-full bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-all"
                        >
                          {isBn && subSub.name_bn ? subSub.name_bn : subSub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}
