import { MetadataRoute } from 'next';
import { db } from '@/lib/store/local-db';
import { Category } from '@/types';

export const dynamic = 'force-dynamic';

function toAbsoluteUrl(rawUrl: string | undefined, baseUrl: string): string | null {
  if (!rawUrl) return null;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  return `${baseUrl}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await db.sync(['products', 'categories', 'brands']);
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store').replace(
    /\/+$/,
    ''
  );
  const currentDate = new Date().toISOString();

  // 1. Static core routes
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: currentDate, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/products`, lastModified: currentDate, changeFrequency: 'daily', priority: 0.95 },
    { url: `${baseUrl}/deals`, lastModified: currentDate, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/new-arrivals`, lastModified: currentDate, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/best-sellers`, lastModified: currentDate, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/category`, lastModified: currentDate, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/about-us`, lastModified: currentDate, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/contact`, lastModified: currentDate, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/track-order`, lastModified: currentDate, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${baseUrl}/shipping-policy`, lastModified: currentDate, changeFrequency: 'monthly', priority: 0.45 },
    { url: `${baseUrl}/return-policy`, lastModified: currentDate, changeFrequency: 'monthly', priority: 0.45 },
    { url: `${baseUrl}/terms-and-conditions`, lastModified: currentDate, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${baseUrl}/privacy-policy`, lastModified: currentDate, changeFrequency: 'monthly', priority: 0.3 },
  ];

  // 2. Dynamic Product routes (including Google Image Sitemap entries)
  const products = db.getProducts();
  const productRoutes: MetadataRoute.Sitemap = products.map((product) => {
    const productImages = (product.images || [])
      .map((img) => toAbsoluteUrl(img.image_url, baseUrl))
      .filter((u): u is string => Boolean(u));

    return {
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: product.created_at || currentDate,
      changeFrequency: 'weekly',
      priority: 0.85,
      ...(productImages.length > 0 ? { images: productImages.slice(0, 5) } : {}),
    };
  });

  // 3. Dynamic Category routes (recursive L1 + L2 + L3 active categories)
  const seenCategorySlugs = new Set<string>();
  const categoryRoutes: MetadataRoute.Sitemap = [];

  const collectCategories = (list: Category[], depth: number) => {
    for (const cat of list) {
      if (!cat || cat.is_active === false || !cat.slug) continue;
      if (!seenCategorySlugs.has(cat.slug)) {
        seenCategorySlugs.add(cat.slug);
        categoryRoutes.push({
          url: `${baseUrl}/category/${cat.slug}`,
          lastModified: currentDate,
          changeFrequency: 'weekly',
          priority: depth === 0 ? 0.8 : depth === 1 ? 0.7 : 0.6,
        });
      }
      if (Array.isArray(cat.subcategories) && cat.subcategories.length > 0) {
        collectCategories(cat.subcategories, depth + 1);
      }
    }
  };
  collectCategories(db.getCategories(), 0);

  // 4. Dynamic Brand routes
  const brands = db.getBrands();
  const brandRoutes: MetadataRoute.Sitemap = brands
    .filter((b) => b.is_active !== false && b.slug)
    .map((brand) => ({
      url: `${baseUrl}/brand/${brand.slug}`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.75,
    }));

  return [...staticRoutes, ...productRoutes, ...brandRoutes, ...categoryRoutes];
}
