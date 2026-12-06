import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'About Us | Authentic Electronics & Smart Gadgets Store in Bangladesh',
  description:
    'Learn about NS TechSphere, Bangladesh’s trusted online tech store for 100% genuine gadgets, official brand warranties, and nationwide Cash on Delivery.',
  alternates: { canonical: `${siteUrl}/about-us` },
};

export default function AboutUsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
