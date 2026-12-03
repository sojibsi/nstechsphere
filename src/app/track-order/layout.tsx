import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  title: 'Track Your Order Live',
  description:
    'Track your NS TechSphere order status in real time using your order number or phone number across Bangladesh.',
  alternates: { canonical: `${siteUrl}/track-order` },
};

export default function TrackOrderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
