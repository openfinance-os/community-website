/**
 * Reads the public directories of the markets we do not operate a full
 * Observatory for, and saves the names and API groups the homepage and market
 * pages show. The UAE has its own collector (collect-observatory.ts).
 *
 *   npm run collect:markets
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { DirectoryEntry, MarketDirectories } from '../src/lib/market-directories.js';

const FILE = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'data',
  'markets',
  'directories.json'
);
export const SOURCES = {
  BR: 'https://data.directory.openbankingbrasil.org.br/participants',
  AU: 'https://api.cdr.gov.au/cdr-register/v1/all/data-holders/brands/summary',
  AU_RECIPIENTS: 'https://api.cdr.gov.au/cdr-register/v1/all/data-recipients',
};

interface BrazilOrganisation {
  OrganisationName: string;
  AuthorisationServers?: {
    CustomerFriendlyName?: string;
    ApiResources?: { ApiFamilyType?: string }[];
  }[];
}
interface AustraliaBrand {
  brandName: string;
  industries: string[];
}

/** Brazilian API family names grouped under the labels the site uses. */
const BRAZIL_GROUPS: Record<string, string[]> = {
  Payments: ['payments-pix'],
  'Account data': ['accounts'],
  'Loans and credit': [
    'credit-cards-accounts',
    'loans',
    'financings',
    'invoice-financings',
    'unarranged-accounts-overdraft',
    'credit-portability',
  ],
  Investments: [
    'funds',
    'bank-fixed-incomes',
    'credit-fixed-incomes',
    'variable-incomes',
    'treasure-titles',
  ],
};
/** Families counted one by one on the Brazil page. */
const BRAZIL_FAMILIES = [
  'payments-pix',
  'accounts',
  'loans',
  'credit-cards-accounts',
  'credit-portability',
  'funds',
];
const AUSTRALIA_GROUPS: Record<string, string> = {
  banking: 'Account data',
  'non-bank-lending': 'Non-bank lending',
  energy: 'Energy',
};

/** Names come from outside: keep plain text of a sane length, nothing else. */
export function plainText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\p{Cc}\p{Cf}<>]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
}

const familiesOf = (org: BrazilOrganisation) =>
  new Set(
    (org.AuthorisationServers ?? []).flatMap((server) =>
      (server.ApiResources ?? []).map((resource) => resource.ApiFamilyType ?? '')
    )
  );

export function transformBrazil(raw: BrazilOrganisation[]) {
  const entries: DirectoryEntry[] = raw.map((org) => {
    const families = familiesOf(org);
    const brands = [
      ...new Set((org.AuthorisationServers ?? []).map((s) => plainText(s.CustomerFriendlyName))),
    ]
      .filter(Boolean)
      .sort((a, b) => a.length - b.length || a.localeCompare(b));
    return {
      name: plainText(org.OrganisationName),
      brands: brands.slice(0, 3),
      publishes: Object.keys(BRAZIL_GROUPS)
        .filter((group) => BRAZIL_GROUPS[group].some((family) => families.has(family)))
        .sort(),
    };
  });
  return {
    entries: entries.sort((a, b) => a.name.localeCompare(b.name)),
    servers: raw.reduce((sum, org) => sum + (org.AuthorisationServers ?? []).length, 0),
    families: Object.fromEntries(
      BRAZIL_FAMILIES.map((family) => [
        family,
        raw.filter((org) => familiesOf(org).has(family)).length,
      ])
    ),
  };
}

export function transformAustralia(raw: AustraliaBrand[]): DirectoryEntry[] {
  return raw
    .map((brand) => ({
      name: plainText(brand.brandName),
      publishes: [
        ...new Set(
          brand.industries.map((industry) => AUSTRALIA_GROUPS[industry] ?? plainText(industry))
        ),
      ].sort(),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** A register does not lose a third of its entries overnight. A bad response does. */
export function assertPlausible(market: string, before: number | undefined, after: number) {
  if (after === 0 || (before !== undefined && after < before * 0.67)) {
    throw new Error(
      `${market}: ${after} entries, was ${before ?? 'unknown'}. Keeping the last good read.`
    );
  }
}

async function getJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return (await response.json()) as T;
}

async function main() {
  // The file is committed, so there is always a last good read to compare with.
  const previous: MarketDirectories = JSON.parse(readFileSync(FILE, 'utf-8'));
  const [brazil, brands, recipients] = await Promise.all([
    getJson<BrazilOrganisation[]>(SOURCES.BR).then(transformBrazil),
    getJson<{ data: AustraliaBrand[] }>(SOURCES.AU, { 'x-v': '2', 'x-min-v': '1' }).then((r) =>
      transformAustralia(r.data)
    ),
    getJson<{ data: { status: string }[] }>(SOURCES.AU_RECIPIENTS, { 'x-v': '3' }),
  ]);
  assertPlausible('Brazil', previous.BR.entries.length, brazil.entries.length);
  assertPlausible('Australia', previous.AU.entries.length, brands.length);
  const observed = new Date().toISOString().slice(0, 10);
  const next: MarketDirectories = {
    BR: { observed, source: SOURCES.BR, ...brazil },
    AU: {
      observed,
      source: SOURCES.AU,
      recipients: recipients.data.filter((r) => r.status === 'ACTIVE').length,
      entries: brands,
    },
  };
  writeFileSync(FILE, JSON.stringify(next, null, 1) + '\n');
  console.log(`Brazil ${brazil.entries.length}, Australia ${brands.length}, read ${observed}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
