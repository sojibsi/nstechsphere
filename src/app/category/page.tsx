import type { Metadata } from 'next';
import { db } from '@/lib/store/local-db';
import { CategoriesClient } from './CategoriesClient';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'All Tech & Electronics Categories in Bangladesh',
  description:
    'Explore all electronics and gadget categories at NS TechSphere: laptops, desktops, monitors, phones, tablets, gaming gear, networking, audio, and accessories in Bangladesh.',
  alternates: {
    canonical: `${siteUrl}/category`,
  },
  openGraph: {
    title: 'All Categories | NS TechSphere',
    description: 'Browse all technology and electronics categories available in Bangladesh.',
    url: `${siteUrl}/category`,
  },
};

export default async function CategoriesIndexPage() {
  await db.sync(['categories']);
  const categories = db.getCategories();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: siteUrl },
          { name: 'All Categories', url: `${siteUrl}/category` },
        ]}
      />
      <CategoriesClient categories={categories} />
    </>
  );
}
