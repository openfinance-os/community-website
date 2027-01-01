import { existingCard, ogCardPath } from './og-cards';

interface GuideSchemaInput {
  title: string;
  description: string;
  /** Site path with leading and trailing slash, such as /learn/tpp-guide/ */
  path: string;
  /** ISO date, the same one the page shows as "Last updated" */
  updated: string;
  site: URL | undefined;
  lang?: 'en' | 'ar';
}

/** Article structured data for the short guides that use GuideArticle.astro. */
export function guideSchema({
  title,
  description,
  path,
  updated,
  site,
  lang = 'en',
}: GuideSchemaInput) {
  const url = new URL(path, site).toString();
  const organization = {
    '@type': 'Organization',
    name: 'Open Finance OS',
    url: new URL('/', site).toString(),
  };
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    image: [new URL(existingCard(ogCardPath(path)) ?? '/og-image.png', site).toString()],
    dateModified: updated,
    author: organization,
    publisher: {
      ...organization,
      logo: { '@type': 'ImageObject', url: new URL('/brand/logo-icon-512.png', site).toString() },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    inLanguage: lang,
    isAccessibleForFree: true,
  };
}
