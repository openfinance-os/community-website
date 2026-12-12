/**
 * RSS feeds of the standards changes page, one per role:
 * /observatory/watch/standards-changes.xml (everyone),
 * /observatory/watch/standards-changes-banks.xml, and
 * /observatory/watch/standards-changes-tpps.xml.
 * Built from data/watch/standards-changes.json, which the daily sync refreshes.
 */
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { FEEDS, feedItems } from '@lib/standards-changes-feed';
import type { StandardsChanges } from '@lib/standards-changes';
import data from '../../../../data/watch/standards-changes.json';

export function getStaticPaths() {
  return FEEDS.map((feed) => ({ params: { feed: feed.slug }, props: { feed } }));
}

export async function GET(context: APIContext) {
  const { feed } = context.props as { feed: (typeof FEEDS)[number] };
  const site = context.site?.toString() || 'https://openfinance-os.org/';
  const page = new URL('observatory/watch/changes/', site).toString();
  const self = new URL(`observatory/watch/${feed.slug}.xml`, site).toString();
  return rss({
    title: feed.title,
    description: `${feed.description} Independent reading aid, not guidance from Nebras or the CBUAE.`,
    site: page,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>en-us</language><atom:link href="${self}" rel="self" type="application/rss+xml"/>`,
    items: feedItems(data as StandardsChanges, feed.role, page),
  });
}
