import { db } from '@/lib/store/local-db';
import { ProductCard } from '@/components/storefront/ProductCard';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const preferredRegion = 'sin1';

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

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-neutral-400">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/products" className="hover:text-foreground">
          Brands
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{brand.name}</span>
      </nav>

      {/* Brand Header */}
      <div className="rounded-2xl sm:rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900/60 p-5 sm:p-10">
        <h1 className="text-xl sm:text-3xl font-black text-foreground uppercase tracking-wider">
          {brand.name}
        </h1>
        {brand.description && (
          <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl mt-2 leading-relaxed">
            {brand.description}
          </p>
        )}
      </div>

      {/* Products Grid */}
      <div>
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <span className="text-xs font-semibold text-neutral-400">
            {products.length} Official Products
          </span>
        </div>

        {products.length === 0 ? (
          <div className="py-20 text-center text-sm text-neutral-400">
            No products available for this brand currently.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-4 md:gap-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
