import type { Metadata } from 'next';
import { Inter, Anek_Bangla, Noto_Sans_Bengali } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/lib/context/app-context';
import { ToastContainer } from '@/components/layout/ToastContainer';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { OrganizationJsonLd, WebSiteJsonLd } from '@/components/seo/JsonLd';
import { MetaPixelTracker } from '@/components/analytics/MetaPixelTracker';
import { db } from '@/lib/store/local-db';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-inter',
});

const anekBangla = Anek_Bangla({
  subsets: ['bengali', 'latin'],
  weight: ['500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-bengali-display',
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-bengali',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'NS TechSphere | Explore the World of Technology | Electronics & Gadgets Bangladesh',
    template: '%s | NS TechSphere',
  },
  description:
    'Explore the World of Technology with NS TechSphere. Shop premium electronics, smart gadgets, computer accessories, gaming gear, and tech accessories with official warranty and Cash on Delivery in Bangladesh.',
  keywords: [
    'NS TechSphere',
    'nstechsphere.store',
    'Explore the World of Technology',
    'Electronics Bangladesh',
    'Smart Gadgets BD',
    'Mobile Accessories Dhaka',
    'Gaming Accessories Bangladesh',
    'Computer & Laptop Accessories BD',
    'Smart Home Bangladesh',
    'Audio & Entertainment BD',
    'Cash on delivery gadgets BD',
  ],
  authors: [{ name: 'NS TechSphere' }],
  creator: 'NS TechSphere',
  publisher: 'NS TechSphere',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: '/images/logo.png',
    shortcut: '/images/logo.png',
    apple: '/images/ns-logo.jpg',
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    alternateLocale: ['en_BD'],
    url: siteUrl,
    siteName: 'NS TechSphere',
    title: 'NS TechSphere | Explore the World of Technology',
    description:
      'Buy 100% authentic tech flagships, electronics, smart gadgets, and everyday technology essentials with official warranty and express delivery in Bangladesh.',
    images: [
      {
        url: `${siteUrl}/images/ns-logo.jpg`,
        width: 800,
        height: 800,
        alt: 'NS TechSphere - Explore the World of Technology',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NS TechSphere | Explore the World of Technology',
    description: 'Official tech devices, authentic brand warranty, express nationwide delivery.',
    images: [`${siteUrl}/images/ns-logo.jpg`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    'facebook-domain-verification': 'qh33fnv08s70jdc4iax9zuo6dgdugm',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await db.sync(['settings', 'categories', 'brands']);
  const settings = db.getSettings();
  const publicSettings = db.getPublicSettings();
  const categories = db.getCategories();
  const brands = db.getBrands();

  const extractVerificationCode = (raw?: string) => {
    const val = String(raw || '').trim();
    if (!val) return '';
    const match = val.match(/content=["']([^"']+)["']/i);
    const extracted = match ? match[1].trim() : val;
    return extracted.replace(/^google-site-verification=/i, '').trim();
  };

  const googleVerification = extractVerificationCode(
    settings.seo?.google_site_verification ||
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      'I9-iNEZ_j45EZcXrViG1hElzwnaVLCPLoIF6CGcP2bQ'
  );
  const bingVerification = extractVerificationCode(
    settings.seo?.bing_site_verification || process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
  );
  const gaMeasurementId = String(
    settings.seo?.google_analytics_id || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ''
  ).trim();

  return (
    <html
      lang="bn"
      className={`${inter.variable} ${notoSansBengali.variable} ${anekBangla.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://dyedvcyexrghgjocnaqn.supabase.co" />
        <link rel="dns-prefetch" href="https://dyedvcyexrghgjocnaqn.supabase.co" />
        {googleVerification && (
          <meta name="google-site-verification" content={googleVerification} />
        )}
        {bingVerification && <meta name="msvalidate.01" content={bingVerification} />}
        <OrganizationJsonLd settings={settings} url={siteUrl} />
        <WebSiteJsonLd url={siteUrl} name={settings.general.brand_name} />
        {gaMeasurementId && /^G-[A-Z0-9]+$/i.test(gaMeasurementId) && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gaMeasurementId}', { anonymize_ip: true });
                `,
              }}
            />
          </>
        )}
        {/* Anti-FOUC script: Light theme & Bengali default on storefront; Admin Panel stays English */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var saved = localStorage.getItem('gng_theme');
                if (saved === 'dark') {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
                var isAdmin = window.location.pathname.indexOf('/control-room-x7k9') === 0;
                var savedLang = localStorage.getItem('gng_lang');
                if (isAdmin || savedLang === 'en') {
                  document.documentElement.lang = 'en';
                  document.documentElement.classList.remove('font-bengali');
                } else {
                  document.documentElement.lang = 'bn';
                  document.documentElement.classList.add('font-bengali');
                }
              } catch (e) {
                document.documentElement.classList.remove('dark');
              }
            `,
          }}
        />
        {/* Meta Pixel Code */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '4161627360797357');
              fbq('track', 'PageView');
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-foreground selection:bg-neutral-800 selection:text-white dark:selection:bg-neutral-200 dark:selection:text-black">
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=4161627360797357&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <AppProvider initialSettings={publicSettings}>
          <MetaPixelTracker />
          <StorefrontShell initialCategories={categories} initialBrands={brands}>
            {children}
          </StorefrontShell>
          <ToastContainer />
        </AppProvider>
      </body>
    </html>
  );
}
