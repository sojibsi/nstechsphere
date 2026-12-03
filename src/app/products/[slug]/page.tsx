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
    return { title: 'Product Not Found | NS TechSphere' };
  }

  const price = product.sale_price ?? product.regular_price;
  const title = product.seo_title
    ? product.seo_title
    : price > 0
    ? `${product.name} - Price in Bangladesh (৳${price.toLocaleString()}) | NS TechSphere`
    : `${product.name} - Price in Bangladesh | NS TechSphere`;
  
  const description = product.seo_description
    ? product.seo_description
    : (product.short_description ||
      `Buy authentic ${product.name} at best price in Bangladesh from NS TechSphere. Genuine gadget with ${product.warranty || 'Official Brand Warranty'} and fast Cash on Delivery.`);

  return {
    title,
    description,
    keywords: [
      product.name,
      `${product.name} price in bd`,
      `${product.brand?.name || 'Electronics'} Bangladesh`,
      'NS TechSphere',
      product.sku,
      ...product.tags,
    ],
    alternates: {
      canonical: `${siteUrl}/products/${product.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/products/${product.slug}`,
      siteName: 'NS TechSphere',
      images: [
        {
          url: product.images[0]?.image_url || '/placeholder.png',
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [product.images[0]?.image_url || '/placeholder.png'],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await db.sync(['products', 'reviews']);
  const { slug } = await params;
  const product = db.getProductBySlug(slug);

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
      <ProductJsonLd product={product} url={siteUrl} currency="BDT" />
      <BreadcrumbJsonLd items={breadcrumbs} />
      <ProductDetailsClient
        product={product}
        relatedProducts={relatedProducts}
        initialReviews={initialReviews}
      />
    </>
  );
}
