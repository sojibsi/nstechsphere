import type { Metadata } from 'next';
import { db } from '@/lib/store/local-db';
import { NewArrivalsClient } from './NewArrivalsClient';
import { BreadcrumbJsonLd, CollectionPageJsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'New Arrival Gadgets & Latest Electronics in Bangladesh',
  description:
    'Discover the newest smart gadgets, mobile accessories, audio gear, and tech arrivals in Bangladesh with official warranty at NS TechSphere.',
  alternates: {
    canonical: `${siteUrl}/new-arrivals`,
  },
  openGraph: {
    title: 'New Arrival Gadgets | NS TechSphere',
    description: 'Explore newly launched electronics and tech accessories in Bangladesh.',
    url: `${siteUrl}/new-arrivals`,
  },
};

export default async function NewArrivalsPage() {
  await db.sync(['products', 'categories', 'brands']);
  const products = db.getProducts();
  const categories = db.getCategories();
  const brands = db.getBrands();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: siteUrl },
          { name: 'New Arrivals', url: `${siteUrl}/new-arrivals` },
        ]}
      />
      <CollectionPageJsonLd
        name="New Arrival Gadgets in Bangladesh"
        description="Latest electronics and smart gadgets newly added to NS TechSphere."
        url={`${siteUrl}/new-arrivals`}
        siteUrl={siteUrl}
        products={products}
      />
      <NewArrivalsClient
        initialProducts={products}
        initialCategories={categories}
        initialBrands={brands}
      />
    </>
  );
}
