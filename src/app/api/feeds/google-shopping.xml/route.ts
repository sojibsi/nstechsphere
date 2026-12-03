import { NextResponse } from 'next/server';
import { db } from '@/lib/store/local-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toAbsoluteUrl(rawUrl: string | undefined, baseUrl: string): string {
  if (!rawUrl) return `${baseUrl}/images/ns-logo.jpg`;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  return `${baseUrl}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
}

export async function GET() {
  await db.sync(['products', 'settings']);
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nstechsphere.store').replace(
    /\/+$/,
    ''
  );
  const settings = db.getSettings();
  const brandName = settings.general.brand_name || 'NS TechSphere';
  const defaultShippingFee = Number(settings.shipping.inside_dhaka_fee || 70);

  // Google Merchant Center requires published products with positive prices
  const products = db
    .getProducts()
    .filter((p) => p.status === 'published' && Number(p.sale_price ?? p.regular_price ?? 0) > 0);

  const itemsXml = products
    .map((p) => {
      const regularPrice = Number(p.regular_price || 0);
      const salePrice = Number(p.sale_price || 0);
      const hasDiscount = salePrice > 0 && salePrice < regularPrice;
      const basePrice = regularPrice > 0 ? regularPrice : salePrice;
      const inStock = p.stock_quantity > 0 && p.stock_status !== 'out_of_stock';
      const primaryImg = toAbsoluteUrl(p.images?.[0]?.image_url, baseUrl);
      const extraImgs = (p.images || [])
        .slice(1, 5)
        .map((img) => `      <g:additional_image_link>${escapeXml(toAbsoluteUrl(img.image_url, baseUrl))}</g:additional_image_link>`)
        .join('\n');

      const desc = (p.short_description || p.full_description || p.name)
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 1000);

      const categoryPath =
        p.categories && p.categories.length > 0
          ? p.categories.map((c) => c.name).join(' > ')
          : 'Electronics & Gadgets';

      const shippingCost = p.free_delivery ? '0.00' : defaultShippingFee.toFixed(2);

      return `    <item>
      <g:id>${escapeXml(p.sku || p.id)}</g:id>
      <g:title>${escapeXml(p.name)}</g:title>
      <g:description>${escapeXml(desc)}</g:description>
      <g:link>${escapeXml(`${baseUrl}/products/${p.slug}`)}</g:link>
      <g:image_link>${escapeXml(primaryImg)}</g:image_link>
${extraImgs ? `${extraImgs}\n` : ''}      <g:availability>${inStock ? 'in_stock' : 'out_of_stock'}</g:availability>
      <g:price>${basePrice.toFixed(2)} BDT</g:price>
${hasDiscount ? `      <g:sale_price>${salePrice.toFixed(2)} BDT</g:sale_price>\n` : ''}      <g:brand>${escapeXml(p.brand?.name || brandName)}</g:brand>
      <g:condition>new</g:condition>
      <g:product_type>${escapeXml(categoryPath)}</g:product_type>
      <g:mpn>${escapeXml(p.sku || p.id)}</g:mpn>
      <g:shipping>
        <g:country>BD</g:country>
        <g:service>Standard Delivery</g:service>
        <g:price>${shippingCost} BDT</g:price>
      </g:shipping>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml(brandName)} - Google Shopping Product Feed</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${escapeXml(
      settings.general.tagline || 'Authentic electronics and smart gadgets in Bangladesh'
    )}</description>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
