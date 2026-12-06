import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/store/local-db';
import { LandingPageClient } from './LandingPageClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await db.sync(['landing_pages', 'products']);
  const lp = db.getLandingPageBySlug(slug);
  if (!lp || !lp.is_active) {
    return { title: 'Offer Not Found', robots: { index: false, follow: false } };
  }
  const product = db.getProductById(lp.product_id);
  const rawImg = product?.images?.[0]?.image_url || '/images/ns-logo.jpg';
  const absImg = /^https?:\/\//i.test(rawImg)
    ? rawImg
    : `${siteUrl}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;

  return {
    title: lp.headline,
    description: lp.subheadline,
    robots: { index: false, follow: false }, // Dedicated ad landing pages stay out of organic duplicates
    openGraph: {
      title: lp.headline,
      description: lp.subheadline,
      url: `${siteUrl}/p/${lp.slug}`,
      images: [{ url: absImg, width: 800, height: 800, alt: product?.name || lp.headline }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: lp.headline,
      description: lp.subheadline,
      images: [absImg],
    },
  };
}

export default async function PublicAdLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await db.sync(['landing_pages', 'products', 'reviews', 'settings']);

  const landingPage = db.getLandingPageBySlug(slug);
  if (!landingPage || !landingPage.is_active) {
    notFound();
  }

  const product = db.getProductById(landingPage.product_id);
  if (!product) {
    notFound();
  }

  const reviews = db.getReviewsByProduct(product.id);
  const settings = db.getSettings();

  return (
    <LandingPageClient
      landingPage={landingPage}
      product={product}
      reviews={reviews}
      settings={settings}
    />
  );
}
