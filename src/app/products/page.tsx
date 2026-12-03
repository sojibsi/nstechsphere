import type { Metadata } from 'next';
import { db } from '@/lib/store/local-db';
import { ProductsClient } from './ProductsClient';
import { BreadcrumbJsonLd, CollectionPageJsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'All Electronics, Gadgets & Tech Accessories Price in Bangladesh',
  description:
    'Browse all authentic electronics, smart gadgets, laptops, monitors, gaming gear, and mobile accessories at the best prices in Bangladesh with official warranty and fast Cash on Delivery.',
  alternates: {
    canonical: `${siteUrl}/products`,
  },
  openGraph: {
    title: 'All Products | NS TechSphere Bangladesh',
    description:
      'Shop genuine gadgets, electronics, and tech accessories with Cash on Delivery across Bangladesh.',
    url: `${siteUrl}/products`,
  },
};

export default async function ProductsPage() {
  await db.sync(['products', 'categories', 'brands']);
  const products = db.getProducts();
  const categories = db.getCategories();
  const brands = db.getBrands();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: siteUrl },
          { name: 'All Products', url: `${siteUrl}/products` },
        ]}
      />
      <CollectionPageJsonLd
        name="All Tech Products & Gadgets in Bangladesh"
        description="Complete catalog of genuine electronics and smart gadgets at NS TechSphere."
        url={`${siteUrl}/products`}
        siteUrl={siteUrl}
        products={products}
      />
      <ProductsClient
        initialProducts={products}
        initialCategories={categories}
        initialBrands={brands}
      />
    </>
  );
}
