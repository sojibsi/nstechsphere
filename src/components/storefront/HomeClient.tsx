'use client';

import React from 'react';
import { Product, Category, Brand } from '@/types';
import { HeroBanner } from '@/components/storefront/HeroBanner';
import { CategoryGrid } from '@/components/storefront/CategoryGrid';
import { ProductCard } from '@/components/storefront/ProductCard';
import { BrandShowcase } from '@/components/storefront/BrandShowcase';
import {
  TekzoSectionHeader,
  PromoBannerTrio,
  BentoShowcaseGrid,
  ExpressDeliveryBanner,
  TrustFeatureStrip,
  WhyChooseUsBento,
  HomeFaqSection,
  CollapsibleSeoAbout,
} from '@/components/storefront/TekzoHomeSections';
import { useApp } from '@/lib/context/app-context';

interface HomeClientProps {
  featured: Product[];
  newArrivals: Product[];
  deals: Product[];
  categories: Category[];
  brands: Brand[];
}

export function HomeClient({
  featured,
  newArrivals,
  deals,
  categories,
  brands,
}: HomeClientProps) {
  const { language } = useApp();
  const isBn = language === 'bn';

  return (
    <div className="space-y-6 sm:space-y-8 pb-6">
      {/* 1. Interactive Multi-Slide Hero Carousel */}
      <HeroBanner />

      {/* 2. Shop By Popular Categories Slider */}
      <CategoryGrid categories={categories} />

      {/* 3. 3-Card Promo Banner Strip */}
      <PromoBannerTrio />

      {/* 4. Shop By Popular Brands Slider */}
      <BrandShowcase brands={brands} />

      {/* 5. Tekzo Bento Promo Grid (Wide Showcase + 2 Stacked Cards) */}
      <BentoShowcaseGrid />

      {/* 6. Featured Tech Gear / Best Deals Grid */}
      {featured.length > 0 && (
        <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
          <TekzoSectionHeader
            title={isBn ? 'আজকের সেরা ফিচার্ড গ্যাজেট' : 'Featured Tech Gear'}
            href="/products?featured=true"
            seeAllLabel={isBn ? 'সব দেখুন' : 'See All'}
          />
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 7. Full-Width Express Delivery & COD Promo Banner */}
      <ExpressDeliveryBanner />

      {/* 8. New Arrivals Grid */}
      {newArrivals.length > 0 && (
        <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
          <TekzoSectionHeader
            title={isBn ? 'নতুন গ্যাজেট কালেকশন' : 'New Arrivals'}
            href="/new-arrivals"
            seeAllLabel={isBn ? 'সব দেখুন' : 'See All'}
          />
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 9. Hot Deals / Discounted Picks (if available) */}
      {deals.length > 0 && (
        <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
          <TekzoSectionHeader
            title={isBn ? 'বিশেষ ছাড়ের সেরা পণ্য' : 'Flash Deals & Special Offers'}
            href="/deals"
            seeAllLabel={isBn ? 'সব দেখুন' : 'See All'}
          />
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
            {deals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 10. 5-Column Soft-Teal Trust & Feature Strip */}
      <TrustFeatureStrip />

      {/* 11. Why Smart Shoppers Choose NS TechSphere? (12-Col Bento) */}
      <WhyChooseUsBento />

      {/* 12. Interactive 2-Column FAQ Accordion */}
      <HomeFaqSection />

      {/* 13. Collapsible More About NS TechSphere */}
      <CollapsibleSeoAbout />
    </div>
  );
}
