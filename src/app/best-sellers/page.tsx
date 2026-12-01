import { db } from '@/lib/store/local-db';
import { BestSellersClient } from './BestSellersClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

export default async function BestSellersPage() {
  await db.sync(['products', 'categories', 'brands']);
  const products = db.getProducts();
  const categories = db.getCategories();
  const brands = db.getBrands();

  return (
    <BestSellersClient
      initialProducts={products}
      initialCategories={categories}
      initialBrands={brands}
    />
  );
}
