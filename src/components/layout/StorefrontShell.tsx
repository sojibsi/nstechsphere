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

  // Check if current route is an admin route
  const isAdmin = pathname.startsWith(adminBase) || pathname.startsWith('/control-room');

  if (isAdmin) {
    // Return ONLY the clean admin layout without storefront header, footer, or buttons
    return <div className="min-h-screen w-full bg-white dark:bg-black text-foreground">{children}</div>;
  }

  const isHomePage = pathname === '/';

  // Storefront customer layout with Tekzo cool mint-gray backdrop
  return (
    <div className="min-h-screen flex flex-col bg-[#EFF4F4] dark:bg-[#090d0d] text-slate-900 dark:text-white">
      <Header initialCategories={initialCategories} initialBrands={initialBrands} />
      <main className={`flex-1 ${isHomePage ? 'pt-0' : 'pt-14 sm:pt-16'}`}>{children}</main>
      <Footer />
      <CartDrawer />
      <WhatsAppButton />
    </div>
  );
}
