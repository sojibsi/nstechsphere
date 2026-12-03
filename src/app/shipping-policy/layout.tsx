import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy in Bangladesh',
  description:
    'Fast Cash on Delivery inside Dhaka and nationwide across Bangladesh. Review NS TechSphere delivery fees, dispatch times, and free delivery offers.',
  alternates: { canonical: `${siteUrl}/shipping-policy` },
};

export default function ShippingPolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
