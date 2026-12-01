import { db } from '@/lib/store/local-db';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { BrandDetailClient } from './BrandDetailClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await db.sync(['brands']);
  const { slug } = await params;
  const brand = db.getBrands().find((b) => b.slug === slug);

  if (!brand) {
    return { title: 'Brand Not Found | NS TechSphere' };
  }

  const title = `${brand.name} Price in Bangladesh | Official Products at NS TechSphere`;
  const description =
    brand.description ||
    `Shop 100% authentic ${brand.name} gadgets and electronics in Bangladesh with official brand warranty and fast Cash on Delivery from NS TechSphere.`;

  return {
    title,
    description,
    keywords: [
      brand.name,
      `${brand.name} Bangladesh`,
      `${brand.name} price in bd`,
      `${brand.name} official showroom`,
      'NS TechSphere',
    ],
    alternates: {
      canonical: `${siteUrl}/brand/${brand.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/brand/${brand.slug}`,
      siteName: 'NS TechSphere',
      images: [
        {
          url: brand.logo_url || '/placeholder.png',
          width: 400,
          height: 400,
          alt: brand.name,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: [brand.logo_url || '/placeholder.png'],
    },
  };
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await db.sync(['brands', 'products']);
  const { slug } = await params;
  const brand = db.getBrands().find((b) => b.slug === slug);

  if (!brand) {
    notFound();
  }

  const products = db.getProducts().filter((p) => p.brand?.slug === slug);

  return <BrandDetailClient brand={brand} products={products} />;
}
