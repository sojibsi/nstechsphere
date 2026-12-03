import { db } from '@/lib/store/local-db';
import { notFound } from 'next/navigation';
import { ProductDetailsClient } from './ProductDetailsClient';
import { ProductJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await db.sync(['products']);
  const { slug } = await params;
  const product = db.getProductBySlug(slug);

  if (!product || product.status !== 'published') {
    return {
      title: 'Product Not Found',
      robots: { index: false, follow: true },
    };
  }

  const price = product.sale_price ?? product.regular_price;
  const title = product.seo_title
    ? product.seo_title.replace(/\s*\|\s*NS TechSphere\s*$/i, '').trim()
    : price > 0
    ? `${product.name} Price in Bangladesh (৳${price.toLocaleString()})`
    : `${product.name} Price in Bangladesh`;

  const description = product.seo_description
    ? product.seo_description
    : product.short_description ||
      `Buy 100% authentic ${product.name} at the best price in Bangladesh from NS TechSphere. Genuine gadget with ${
        product.warranty || 'Official Brand Warranty'
      } and fast nationwide Cash on Delivery.`;

  const rawOgImg = product.images[0]?.image_url || '/images/ns-logo.jpg';
  const ogImg = /^https?:\/\//i.test(rawOgImg)
    ? rawOgImg
    : `${siteUrl}${rawOgImg.startsWith('/') ? '' : '/'}${rawOgImg}`;

  return {
    title,
    description,
    keywords: [
      product.name,
      `${product.name} price in Bangladesh`,
      `${product.name} price in BD`,
      `${product.brand?.name || 'Electronics'} Bangladesh`,
      'NS TechSphere',
      product.sku,
      ...product.tags,
    ],
    alternates: {
      canonical: `${siteUrl}/products/${product.slug}`,
    },
    openGraph: {
      title: `${title} | NS TechSphere`,
      description,
      url: `${siteUrl}/products/${product.slug}`,
      siteName: 'NS TechSphere',
      images: [
        {
          url: ogImg,
          width: 800,
          height: 800,
          alt: product.name,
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

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await db.sync(['products', 'reviews', 'settings']);
  const { slug } = await params;
  const product = db.getProductBySlug(slug);
  const storeSettings = db.getSettings();

  if (!product || product.status !== 'published') {
    notFound();
  }

  // Related products from same category or brand (padded with other published products up to 8 for smooth slider)
  const allPublished = db.getProducts().filter((p) => p.id !== product.id);
  const matchingRelated = allPublished.filter(
    (p) =>
      p.brand_id === product.brand_id ||
      p.categories.some((c) => product.categories.some((pc) => pc.id === c.id))
  );
  const matchingIds = new Set(matchingRelated.map((p) => p.id));
  const fallbackRelated = allPublished.filter((p) => !matchingIds.has(p.id));
  const relatedProducts = [...matchingRelated, ...fallbackRelated].slice(0, 8);

  const initialReviews = db.getReviewsByProduct(product.id);

  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    {
      name: product.categories[0]?.name || 'Products',
      url: `${siteUrl}/category/${product.categories[0]?.slug || 'products'}`,
    },
    { name: product.name, url: `${siteUrl}/products/${product.slug}` },
  ];

  return (
    <>
      <ProductJsonLd
        product={product}
        url={siteUrl}
        currency="BDT"
        reviews={initialReviews}
        shippingFee={storeSettings.shipping.inside_dhaka_fee}
      />
      <BreadcrumbJsonLd items={breadcrumbs} />
      <ProductDetailsClient
        product={product}
        relatedProducts={relatedProducts}
        initialReviews={initialReviews}
      />
    </>
  );
}
