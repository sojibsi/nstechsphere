import { db } from '@/lib/store/local-db';
import { HomeClient } from '@/components/storefront/HomeClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  await db.sync(['products', 'categories', 'brands']);
  const products = db.getProducts();
  const categories = db.getCategories();
  const brands = db.getBrands();

  const featured = products.filter((p) => p.is_featured);
  const newArrivals = products.slice(0, 4);

  return (
    <HomeClient
      featured={featured}
      newArrivals={newArrivals}
      categories={categories}
      brands={brands}
    />
  );
}
