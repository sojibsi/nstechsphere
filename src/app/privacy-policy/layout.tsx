import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Understand how NS TechSphere protects your personal information, order history, and account security.',
  alternates: { canonical: `${siteUrl}/privacy-policy` },
};

export default function PrivacyPolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
