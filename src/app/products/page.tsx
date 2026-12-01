import { db } from '@/lib/store/local-db';
import { ProductsClient } from './ProductsClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

export default async function ProductsPage() {
  await db.sync(['products', 'categories', 'brands']);
  const products = db.getProducts();
  const categories = db.getCategories();
  const brands = db.getBrands();

  return (
    <ProductsClient
      initialProducts={products}
      initialCategories={categories}
      initialBrands={brands}
    />
  );
}
