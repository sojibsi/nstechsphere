import { db } from '@/lib/store/local-db';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { BrandDetailClient } from './BrandDetailClient';
import { BreadcrumbJsonLd, CollectionPageJsonLd } from '@/components/seo/JsonLd';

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
    return {
      title: 'Brand Not Found',
      robots: { index: false, follow: true },
    };
  }

  const title = `${brand.name} Official Products & Price in Bangladesh`;
  const description =
    brand.description ||
    `Shop 100% authentic ${brand.name} gadgets and electronics in Bangladesh with official brand warranty and fast Cash on Delivery from NS TechSphere.`;

  const rawOgImg = brand.logo_url || '/images/ns-logo.jpg';
  const ogImg = /^https?:\/\//i.test(rawOgImg)
    ? rawOgImg
    : `${siteUrl}${rawOgImg.startsWith('/') ? '' : '/'}${rawOgImg}`;

  return {
    title,
    description,
    keywords: [
      brand.name,
      `${brand.name} Bangladesh`,
      `${brand.name} price in BD`,
      `${brand.name} official store Bangladesh`,
      'NS TechSphere',
    ],
    alternates: {
      canonical: `${siteUrl}/brand/${brand.slug}`,
    },
    openGraph: {
      title: `${title} | NS TechSphere`,
      description,
      url: `${siteUrl}/brand/${brand.slug}`,
      siteName: 'NS TechSphere',
      images: [
        {
          url: ogImg,
          width: 400,
          height: 400,
          alt: brand.name,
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

  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    { name: brand.name, url: `${siteUrl}/brand/${brand.slug}` },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <CollectionPageJsonLd
        name={`${brand.name} Official Products in Bangladesh`}
        description={
          brand.description ||
          `Shop authentic ${brand.name} products in Bangladesh at NS TechSphere.`
        }
        url={`${siteUrl}/brand/${brand.slug}`}
        siteUrl={siteUrl}
        products={products}
      />
      <BrandDetailClient brand={brand} products={products} />
    </>
  );
}
