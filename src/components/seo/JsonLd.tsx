import React from 'react';
import { Product, Review, WebsiteSettings } from '@/types';

function toAbsoluteUrl(rawUrl: string | undefined, siteUrl: string): string {
  const base = siteUrl.replace(/\/+$/, '');
  if (!rawUrl) return `${base}/images/ns-logo.jpg`;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  return `${base}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
}

interface OrganizationJsonLdProps {
  settings: WebsiteSettings;
  url: string;
}

export function OrganizationJsonLd({ settings, url }: OrganizationJsonLdProps) {
  const base = url.replace(/\/+$/, '');
  const logoAbs = toAbsoluteUrl(settings.general.logo_url || '/images/ns-logo.jpg', base);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    '@id': `${base}/#organization`,
    name: settings.general.brand_name || 'NS TechSphere',
    alternateName: 'NS TechSphere Bangladesh',
    url: base,
    logo: {
      '@type': 'ImageObject',
      url: logoAbs,
    },
    image: logoAbs,
    description:
      settings.general.tagline ||
      'Authentic electronics, smart gadgets, laptops, and tech accessories in Bangladesh.',
    telephone: settings.general.phone,
    email: settings.general.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.general.address,
      addressLocality: 'Dhaka',
      addressRegion: 'Dhaka',
      postalCode: '1000',
      addressCountry: 'BD',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: settings.general.phone,
        contactType: 'customer service',
        areaServed: 'BD',
        availableLanguage: ['Bengali', 'English'],
      },
    ],
    currenciesAccepted: 'BDT',
    paymentAccepted: 'Cash on Delivery, bKash, Nagad',
    priceRange: '৳৳',
    sameAs: [
      settings.social.facebook,
      settings.social.instagram,
      settings.social.youtube,
    ].filter((u) => Boolean(u && /^https?:\/\//i.test(u))),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface WebSiteJsonLdProps {
  url: string;
  name: string;
}

export function WebSiteJsonLd({ url, name }: WebSiteJsonLdProps) {
  const base = url.replace(/\/+$/, '');
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name,
    url: base,
    inLanguage: ['bn-BD', 'en-BD'],
    publisher: {
      '@id': `${base}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${base}/products?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface ProductJsonLdProps {
  product: Product;
  url: string;
  currency?: string;
  reviews?: Review[];
  shippingFee?: number;
}

export function ProductJsonLd({
  product,
  url,
  currency = 'BDT',
  reviews = [],
  shippingFee = 70,
}: ProductJsonLdProps) {
  const base = url.replace(/\/+$/, '');
  const currentPrice = Number(product.sale_price ?? product.regular_price ?? 0);
  const hasPrice = currentPrice > 0;
  const inStock = product.stock_quantity > 0 && product.stock_status !== 'out_of_stock';
  const productUrl = `${base}/products/${product.slug}`;

  const images =
    product.images && product.images.length > 0
      ? product.images.map((img) => toAbsoluteUrl(img.image_url, base))
      : [`${base}/images/ns-logo.jpg`];

  const cleanDescription = (product.short_description || product.full_description || product.name)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 320);

  const offer: Record<string, any> = {
    '@type': 'Offer',
    url: productUrl,
    priceCurrency: currency,
    priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    itemCondition: 'https://schema.org/NewCondition',
    availability: !hasPrice
      ? 'https://schema.org/PreOrder'
      : inStock
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock',
    seller: {
      '@type': 'Organization',
      name: 'NS TechSphere',
      url: base,
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'BD',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: 7,
      returnMethod: 'https://schema.org/ReturnByMail',
    },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: product.free_delivery ? '0.00' : Number(shippingFee).toFixed(2),
        currency: 'BDT',
      },
      shippingDestination: {
        '@type': 'DefinedRegion',
        addressCountry: 'BD',
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: 0,
          maxValue: 1,
          unitCode: 'd',
        },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: 1,
          maxValue: 3,
          unitCode: 'd',
        },
      },
    },
  };

  if (hasPrice) {
    offer.price = currentPrice;
  }

  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${productUrl}#product`,
    name: product.name,
    image: images,
    description: cleanDescription,
    sku: product.sku,
    mpn: product.sku,
    category: product.categories?.[0]?.name || 'Electronics & Gadgets',
    brand: {
      '@type': 'Brand',
      name: product.brand?.name || 'NS TechSphere',
    },
    offers: offer,
  };

  // Real approved customer reviews + computed AggregateRating for Google 5-star Rich Results
  const approvedReviews = reviews.filter((r) => r.is_approved !== false && Number(r.rating) > 0);
  if (approvedReviews.length > 0) {
    const avg =
      approvedReviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
      approvedReviews.length;
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(avg.toFixed(1)),
      reviewCount: approvedReviews.length,
      bestRating: 5,
      worstRating: 1,
    };
    schema.review = approvedReviews.slice(0, 5).map((r) => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: r.customer_name || 'Verified Customer',
      },
      datePublished: (r.created_at || new Date().toISOString()).slice(0, 10),
      reviewBody: r.comment,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: Number(r.rating),
        bestRating: 5,
        worstRating: 1,
      },
    }));
  } else if (product.rating && product.review_count && product.review_count > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.review_count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface BreadcrumbJsonLdProps {
  items: { name: string; url: string }[];
}

export function BreadcrumbJsonLd({ items }: BreadcrumbJsonLdProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface CollectionPageJsonLdProps {
  name: string;
  description: string;
  url: string;
  siteUrl: string;
  products: Product[];
}

export function CollectionPageJsonLd({
  name,
  description,
  url,
  siteUrl,
  products,
}: CollectionPageJsonLdProps) {
  const base = siteUrl.replace(/\/+$/, '');
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url,
    isPartOf: {
      '@id': `${base}/#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.slice(0, 24).map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${base}/products/${p.slug}`,
        name: p.name,
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
