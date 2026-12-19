import { addressLine, business as live, confirmedCuisine, isSet, type Business, type Day } from './business';
import { t } from './i18n';
import { SITE_URL } from './site';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function jsonLd(b: Business = live) {
  const cuisine = confirmedCuisine(b);
  const cap = (d: string) => d[0].toUpperCase() + d.slice(1);
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: b.name,
    url: SITE_URL,
    image: `${SITE_URL}og.jpg`,
    telephone: b.phone.schema,
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.address.street,
      addressLocality: b.address.city,
      addressRegion: b.address.region,
      postalCode: b.address.postalCode,
      addressCountry: b.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: b.geo.lat, longitude: b.geo.lng },
    hasMap: b.googleMapsUrl,
    servesCuisine: cuisine ? ['Halal', cuisine] : ['Halal'],
    priceRange: b.price,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: b.rating.value,
      reviewCount: b.rating.count,
    },
    ...(isSet(b.hours) && {
      openingHoursSpecification: Object.entries(b.hours).flatMap(([day, ranges]) =>
        ranges === 'closed'
          ? []
          : ranges.map((r) => ({
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: cap(day as Day),
              opens: r.open,
              closes: r.close,
            })),
      ),
    }),
    ...(isSet(b.socials) && { sameAs: b.socials.map((s) => s.url) }),
  };
}

/** Everything in <head> that depends on business.ts. Injected at build time. */
export function headTags(b: Business = live) {
  const title = t.meta.title(b.name, confirmedCuisine(b), `${b.address.city}, ${b.address.region}`);
  const desc = t.meta.description(b.address.street, b.address.city, b.rating.value);
  const og = `${SITE_URL}og.jpg`;
  const meta = (k: 'name' | 'property', n: string, c: string) => `<meta ${k}="${n}" content="${esc(c)}">`;
  return [
    `<title>${esc(title)}</title>`,
    meta('name', 'description', desc),
    ...(b.isApprovedByOwner ? [] : ['<meta name="robots" content="noindex">']),
    `<link rel="canonical" href="${SITE_URL}">`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', b.name),
    meta('property', 'og:title', title),
    meta('property', 'og:description', desc),
    meta('property', 'og:url', SITE_URL),
    meta('property', 'og:image', og),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', t.meta.ogAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    // "<" is escaped so no value can close the script element early.
    `<script type="application/ld+json">${JSON.stringify(jsonLd(b)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

export const footerAddress = (b: Business = live) => addressLine(b);
