import type { Metadata } from 'next';
import { db } from '@/lib/store/local-db';
import { DealsClient } from './DealsClient';
import { BreadcrumbJsonLd, CollectionPageJsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'Best Tech Deals, Offers & Discounts in Bangladesh',
  description:
    'Save big on genuine gadgets, headphones, smartwatches, gaming peripherals, and electronics with exclusive discounts and fast Cash on Delivery in Bangladesh.',
  alternates: {
    canonical: `${siteUrl}/deals`,
  },
  openGraph: {
    title: 'Best Tech Deals & Offers | NS TechSphere',
    description: 'Exclusive flash offers and discounted genuine tech gadgets in Bangladesh.',
    url: `${siteUrl}/deals`,
  },
};

export default async function DealsPage() {
  await db.sync(['products']);
  const discountedProducts = db
    .getProducts()
    .filter((p) => p.sale_price && p.sale_price < p.regular_price);

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: siteUrl },
          { name: 'Deals & Offers', url: `${siteUrl}/deals` },
        ]}
      />
      <CollectionPageJsonLd
        name="Best Tech Deals & Discounts in Bangladesh"
        description="Discounted authentic gadgets and electronics at NS TechSphere."
        url={`${siteUrl}/deals`}
        siteUrl={siteUrl}
        products={discountedProducts}
      />
      <DealsClient products={discountedProducts} />
    </>
  );
}
