import { db } from '@/lib/store/local-db';
import { NewArrivalsClient } from './NewArrivalsClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

export default async function NewArrivalsPage() {
  await db.sync(['products', 'categories', 'brands']);
  const products = db.getProducts();
  const categories = db.getCategories();
  const brands = db.getBrands();

  return (
    <NewArrivalsClient
      initialProducts={products}
      initialCategories={categories}
      initialBrands={brands}
    />
  );
}
