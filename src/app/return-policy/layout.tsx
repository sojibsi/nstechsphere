import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'Return, Refund & Official Warranty Policy',
  description:
    'Read NS TechSphere’s transparent 7-day return, exchange, and official brand warranty claim policy for electronics and gadgets in Bangladesh.',
  alternates: { canonical: `${siteUrl}/return-policy` },
};

export default function ReturnPolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
