'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/storefront/CartDrawer';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { Category, Brand } from '@/types';

export function StorefrontShell({
  children,
  initialCategories,
  initialBrands,
}: {
  children: React.ReactNode;
  initialCategories?: Category[];
  initialBrands?: Brand[];
}) {
  const pathname = usePathname();
  const adminBase = process.env.NEXT_PUBLIC_ADMIN_ROUTE || '/control-room-x7k9';

  // Check if current route is an admin route or standalone ad landing page (/p/...)
  const isAdmin = pathname.startsWith(adminBase) || pathname.startsWith('/control-room');
  const isLandingPage = pathname === '/p' || pathname.startsWith('/p/');

  if (isAdmin) {
    // Return ONLY the clean admin layout without storefront header, footer, or buttons
    return <div className="min-h-screen w-full bg-white dark:bg-black text-foreground">{children}</div>;
  }

  if (isLandingPage) {
    // Pure distraction-free Ad Landing Page (NO header, NO search bar, NO bottom menu, NO footer links!)
    return <div className="min-h-screen w-full bg-[#F6F6F7] dark:bg-black text-neutral-950 dark:text-white">{children}</div>;
  }

  const isHomePage = pathname === '/';
  const isInlineFilterPage =
    pathname === '/products' || pathname === '/new-arrivals' || pathname === '/best-sellers';

  // Storefront customer layout with crisp monochrome light-gray/black backdrop
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F7] dark:bg-black text-neutral-950 dark:text-white">
      <Header initialCategories={initialCategories} initialBrands={initialBrands} />
      <main
        className={`flex-1 ${
          isHomePage
            ? 'pt-0'
            : isInlineFilterPage
            ? 'pt-[54px] md:pt-2'
            : 'pt-[52px] md:pt-[54px]'
        }`}
      >
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppButton />
    </div>
  );
}
