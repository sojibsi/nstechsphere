import { db } from '@/lib/store/local-db';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CategoryDetailClient } from './CategoryDetailClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await db.sync(['categories']);
  const { slug } = await params;
  const category = db.getCategoryBySlug(slug);

  if (!category) {
    return { title: 'Category Not Found | NS TechSphere' };
  }

  const title = `${category.name} Price in Bangladesh | Buy Online at NS TechSphere`;
  const description =
    category.description ||
    `Explore authentic ${category.name} collection at NS TechSphere. Best prices in Bangladesh with brand warranty and fast cash on delivery.`;

  return {
    title,
    description,
    keywords: [
      category.name,
      category.name_bn || '',
      `${category.name} BD`,
      `${category.name} price in Bangladesh`,
      'NS TechSphere',
      'authentic electronics BD',
    ].filter(Boolean),
    alternates: {
      canonical: `${siteUrl}/category/${category.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/category/${category.slug}`,
      siteName: 'NS TechSphere',
      images: [
        {
          url: category.image_url || '/placeholder.png',
          width: 800,
          height: 600,
          alt: category.name,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [category.image_url || '/placeholder.png'],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await db.sync(['categories', 'products']);
  const { slug } = await params;
  const category = db.getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const parentCategory = db.getParentCategoryBySubSlug(slug) || null;
  const matchingSlugs = db.getCategorySlugsIncludingChildren(slug);

  const products = db
    .getProducts()
    .filter((p) => p.categories.some((c) => matchingSlugs.has(c.slug)));

  return (
    <CategoryDetailClient
      category={category}
      parentCategory={parentCategory}
      products={products}
    />
  );
}
