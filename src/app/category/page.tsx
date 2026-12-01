import { db } from '@/lib/store/local-db';
import { CategoriesClient } from './CategoriesClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function CategoriesIndexPage() {
  await db.sync(['categories']);
  const categories = db.getCategories();

  return <CategoriesClient categories={categories} />;
}
