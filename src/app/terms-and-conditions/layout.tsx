import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'Review the terms and conditions governing purchases, warranties, and deliveries on NS TechSphere Bangladesh.',
  alternates: { canonical: `${siteUrl}/terms-and-conditions` },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
