import snapshot from '../../data/observatory/snapshots/latest.json';
import type { ObservatorySnapshot } from './types';
import { australia, brazil, uae } from './market-directories';

/**
 * Country editions. The UAE is the only open one. A country opens when its facts
 * come from official sources, its data is read live and someone looks after it:
 * then set `open`, and `../editions` publishes its page. Until then only the
 * private preview has it, as a draft.
 */
export interface Market {
  code: string;
  slug: string;
  name: string;
  open: boolean;
  authority: string;
  framework: string;
  model: string;
  count: {
    value: number;
    noun: string;
    observed: string;
    sourceUrl: string;
    second: string;
    /** Credit the source's licence asks for. */
    credit?: string;
  };
  sourceUrl: string;
  lon: number;
  lat: number;
}

const production = (snapshot as unknown as { production: ObservatorySnapshot }).production;

export const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** The open edition, then the next ones in the order they are planned. */
export const markets: Market[] = [
  {
    code: 'AE',
    slug: 'uae',
    name: 'United Arab Emirates',
    open: true,
    authority: 'Central Bank of the UAE',
    framework: 'Open Finance Framework',
    model: 'One central API Hub',
    count: {
      value: production.summary.totalParticipants,
      noun: 'production directory registrations',
      observed: shortDate(uae.observed),
      sourceUrl: uae.source,
      second: `${production.summary.liveInProduction ?? 0} list an authorization server`,
    },
    sourceUrl: 'https://rulebook.centralbank.ae/en/rulebook/open-finance-framework-0',
    lon: 54.3,
    lat: 24,
  },
  {
    code: 'BR',
    slug: 'brazil',
    name: 'Brazil',
    open: false,
    authority: 'Banco Central do Brasil',
    framework: 'Open Finance Brasil',
    model: 'Direct bank APIs, shared directory',
    count: {
      value: brazil.entries.length,
      noun: 'organisations in the public directory',
      observed: shortDate(brazil.observed),
      sourceUrl: brazil.source,
      second: `${brazil.servers} authorization servers between them`,
    },
    sourceUrl: 'https://www.bcb.gov.br/en/financialstability/open_finance',
    lon: -51.9,
    lat: -12.5,
  },
  {
    code: 'AU',
    slug: 'australia',
    name: 'Australia',
    open: false,
    authority: 'ACCC and Treasury',
    framework: 'Consumer Data Right',
    model: 'Direct APIs, public register',
    count: {
      value: australia.entries.length,
      noun: 'brands on the public register',
      observed: shortDate(australia.observed),
      sourceUrl: australia.source,
      second: `${australia.recipients} accredited data recipients`,
      credit: '© Commonwealth of Australia, CC BY 3.0 AU',
    },
    sourceUrl: 'https://www.cdr.gov.au/what-is-cdr',
    lon: 134,
    lat: -25.3,
  },
];
export const uaeMarket = markets[0];
export const nextEditions = markets.filter((m) => !m.open);

/** What has to be true before a country becomes an edition. */
export const EDITION_RULES = [
  {
    title: 'Official sources',
    text: 'Every rule and date comes from the authority itself, not from press reports.',
  },
  {
    title: 'Live data',
    text: 'We read its public directory every day and keep the history.',
  },
  {
    title: 'Someone who looks after it',
    text: 'A named person who works in that market and reviews what we say.',
  },
] as const;
