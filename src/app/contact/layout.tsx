import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'Contact & Customer Support',
  description:
    'Contact NS TechSphere customer support in Dhaka, Bangladesh via phone, WhatsApp, or support ticket for order inquiries, warranty claims, and product advice.',
  alternates: { canonical: `${siteUrl}/contact` },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
