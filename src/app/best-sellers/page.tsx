import type { Metadata } from 'next';
import { db } from '@/lib/store/local-db';
import { BestSellersClient } from './BestSellersClient';
import { BreadcrumbJsonLd, CollectionPageJsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'Best Selling Gadgets & Popular Electronics in Bangladesh',
  description:
    'Shop top-rated, best-selling earbuds, smartwatches, power banks, keyboards, and tech accessories loved by customers across Bangladesh.',
  alternates: {
    canonical: `${siteUrl}/best-sellers`,
  },
  openGraph: {
    title: 'Best Sellers | NS TechSphere',
    description: 'Most popular authentic gadgets and electronics in Bangladesh.',
    url: `${siteUrl}/best-sellers`,
  },
};

export default async function BestSellersPage() {
  await db.sync(['products', 'categories', 'brands']);
  const products = db.getProducts();
  const categories = db.getCategories();
  const brands = db.getBrands();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: siteUrl },
          { name: 'Best Sellers', url: `${siteUrl}/best-sellers` },
        ]}
      />
      <CollectionPageJsonLd
        name="Best Selling Gadgets in Bangladesh"
        description="Top-selling electronics and tech gear at NS TechSphere."
        url={`${siteUrl}/best-sellers`}
        siteUrl={siteUrl}
        products={products}
      />
      <BestSellersClient
        initialProducts={products}
        initialCategories={categories}
        initialBrands={brands}
      />
    </>
  );
}
