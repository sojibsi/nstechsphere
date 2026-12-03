import { db } from '@/lib/store/local-db';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CategoryDetailClient } from './CategoryDetailClient';
import { BreadcrumbJsonLd, CollectionPageJsonLd } from '@/components/seo/JsonLd';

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
    return {
      title: 'Category Not Found',
      robots: { index: false, follow: true },
    };
  }

  const title = `${category.name} Price in Bangladesh`;
  const description =
    category.description ||
    `Explore 100% authentic ${category.name} collection in Bangladesh at NS TechSphere. Compare latest prices, official warranty, and fast Cash on Delivery nationwide.`;

  const rawOgImg = category.image_url || '/images/ns-logo.jpg';
  const ogImg = /^https?:\/\//i.test(rawOgImg)
    ? rawOgImg
    : `${siteUrl}${rawOgImg.startsWith('/') ? '' : '/'}${rawOgImg}`;

  return {
    title,
    description,
    keywords: [
      category.name,
      category.name_bn || '',
      `${category.name} BD`,
      `${category.name} price in Bangladesh`,
      `Buy ${category.name} online Bangladesh`,
      'NS TechSphere',
    ].filter(Boolean),
    alternates: {
      canonical: `${siteUrl}/category/${category.slug}`,
    },
    openGraph: {
      title: `${title} | NS TechSphere`,
      description,
      url: `${siteUrl}/category/${category.slug}`,
      siteName: 'NS TechSphere',
      images: [
        {
          url: ogImg,
          width: 800,
          height: 600,
          alt: category.name,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | NS TechSphere`,
      description,
      images: [ogImg],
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

  const ancestors = db.getCategoryAncestors(slug);
  const matchingSlugs = db.getCategorySlugsIncludingChildren(slug);

  const products = db
    .getProducts()
    .filter((p) => p.categories.some((c) => matchingSlugs.has(c.slug)));

  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    { name: 'Categories', url: `${siteUrl}/category` },
    ...ancestors.map((a) => ({
      name: a.name,
      url: `${siteUrl}/category/${a.slug}`,
    })),
    { name: category.name, url: `${siteUrl}/category/${category.slug}` },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <CollectionPageJsonLd
        name={`${category.name} Price in Bangladesh`}
        description={
          category.description ||
          `Shop authentic ${category.name} products in Bangladesh at NS TechSphere.`
        }
        url={`${siteUrl}/category/${category.slug}`}
        siteUrl={siteUrl}
        products={products}
      />
      <CategoryDetailClient
        category={category}
        ancestors={ancestors}
        products={products}
      />
    </>
  );
}
