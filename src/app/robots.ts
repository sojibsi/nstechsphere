import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store').replace(
    /\/+$/,
    ''
  );
  const adminRoute = process.env.NEXT_PUBLIC_ADMIN_ROUTE || '/control-room-x7k9';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/feeds/'],
        disallow: [
          `${adminRoute}/`,
          '/p/',
          '/account',
          '/account/',
          '/cart',
          '/checkout',
          '/checkout/',
          '/order-confirmation/',
          '/api/',
          '/_next/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
