import { db } from '@/lib/store/local-db';
import { DealsClient } from './DealsClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function DealsPage() {
  await db.sync(['products']);
  const discountedProducts = db
    .getProducts()
    .filter((p) => p.sale_price && p.sale_price < p.regular_price);

  return <DealsClient products={discountedProducts} />;
}
