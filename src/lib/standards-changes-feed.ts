/**
 * RSS feeds of the standards changes page: one for everyone, one for banks and
 * insurers, one for TPPs. The site is static, so each role gets its own file
 * instead of a query string. Items carry Nebras's own words and link to
 * Nebras's page; the guid is stable per entry, so a reader shows each change
 * once.
 */
import { FAMILY_LABEL, type Role } from './standards-families';
import {
  isNoChange,
  type Entry,
  type RoleFilter,
  type StandardsChanges,
} from './standards-changes';

export interface Feed {
  slug: string;
  role: RoleFilter;
  title: string;
  description: string;
}

export const FEEDS: Feed[] = [
  {
    slug: 'standards-changes',
    role: 'all',
    title: 'Open Finance OS: UAE standards changes',
    description:
      "API Hub releases, v2.1 errata and v2.1 → v2.2 changes from Nebras's published registers, for banks, insurers and TPPs.",
  },
  {
    slug: 'standards-changes-banks',
    role: 'lfi',
    title: 'Open Finance OS: UAE standards changes for banks and insurers',
    description:
      "API Hub releases, v2.1 errata and v2.1 → v2.2 changes from Nebras's published registers that name banks and insurers (LFIs).",
  },
  {
    slug: 'standards-changes-tpps',
    role: 'tpp',
    title: 'Open Finance OS: UAE standards changes for TPPs',
    description:
      "API Hub releases, v2.1 errata and v2.1 → v2.2 changes from Nebras's published registers that name TPPs.",
  },
];

const ROLE: Record<Role, string> = { lfi: 'banks & insurers', tpp: 'TPPs' };
const KIND_PREFIX: Record<Entry['kind'], (v: string) => string> = {
  hub: (v) => `API Hub ${v}`,
  errata: (v) => `Errata ${v}`,
  v22: (v) => `V2.2 (${v.replace(/^v2\.2-/, '')})`,
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export interface FeedItem {
  title: string;
  link: string;
  pubDate?: Date;
  description: string;
  content: string;
  customData: string;
}

/** Feed items for a role, dated entries newest first, then V2.2 changes (undated). */
export function feedItems(doc: StandardsChanges, role: RoleFilter, pageUrl: string): FeedItem[] {
  const entries = doc.entries.filter((e) => role === 'all' || e.audience.includes(role));
  const dated = entries
    .filter((e) => e.date)
    .sort((a, b) => (b.date as string).localeCompare(a.date as string));
  const undated = entries.filter((e) => !e.date);
  return [...dated, ...undated].map((e) => {
    const noChange = isNoChange(e, role);
    const who = e.audience.map((r) => ROLE[r]).join(' and ');
    const src =
      e.audienceSource === 'nebras' ? 'per Nebras' : 'our inference from the specs touched';
    const families = e.families.map((f) => FAMILY_LABEL[f]).join(', ');
    const meta = `For ${who} (${src}). API families: ${families}.${noChange ? ' Nebras: no change required.' : ''}`;
    const pageLink = `${pageUrl}#${e.id}`;
    return {
      title: `${KIND_PREFIX[e.kind](e.version)}: ${e.title}`,
      link: e.url,
      ...(e.date ? { pubDate: new Date(`${e.date}T00:00:00Z`) } : {}),
      description: `${e.text} ${meta}`,
      content:
        `<p><b>${esc(e.textLabel)}, as published:</b> ${esc(e.text)}</p>` +
        `<p>${esc(meta)}</p>` +
        (e.endpoints.length
          ? `<p>${e.endpoints.map((x) => `<code>${esc(x)}</code>`).join(' ')}</p>`
          : '') +
        `<p><a href="${esc(e.url)}">Read on Nebras</a> · <a href="${esc(pageLink)}">See it with filters on Open Finance OS</a></p>` +
        (e.kind === 'v22'
          ? '<p>From a V2.2 release candidate. V2.2 Final is not yet published, and this entry may change.</p>'
          : ''),
      customData: `<guid isPermaLink="false">openfinance-os:standards:${e.kind}:${e.id}</guid>`,
    };
  });
}
