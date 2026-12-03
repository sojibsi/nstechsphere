import type { Metadata } from 'next';
import { db } from '@/lib/store/local-db';
import { HomeClient } from '@/components/storefront/HomeClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  alternates: {
    canonical: siteUrl,
  },
};

export default async function HomePage() {
  await db.sync(['products', 'categories', 'brands']);
  const products = db.getProducts();
  const categories = db.getCategories();
  const brands = db.getBrands();

  const featuredList = products.filter((p) => p.is_featured);
  const featured = (featuredList.length > 0 ? featuredList : products).slice(0, 10);
  const newArrivals = products.slice(0, 10);
  const deals = products
    .filter((p) => p.sale_price !== undefined && p.sale_price !== null && p.sale_price < p.regular_price)
    .slice(0, 5);

  return (
    <HomeClient
      featured={featured}
      newArrivals={newArrivals}
      deals={deals}
      categories={categories}
      brands={brands}
    />
  );
}
