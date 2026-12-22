/**
 * The countries the timeline and the comparison cover. A country is here when
 * its scheme can be cited to an official or operator page. Being here does not
 * make it an edition: see `../markets`. Never ranked; always alphabetical.
 */
import { markets, type Market } from '../markets';

export interface Country {
  code: string;
  name: string;
  /** Name inside a sentence. */
  inText: string;
  authority: string;
  framework: string;
  state: string;
  covers: string[];
  /** A directory we read ourselves. */
  count?: Market['count'];
  /** The operator's own total, quoted with its date. */
  reported?: { value: string; noun: string; period: string; sourceUrl: string };
  sourceUrl: string;
  lon: number;
  lat: number;
}
const counted = (code: string) => markets.find((m) => m.code === code)!.count;

const unsorted: Country[] = [
  {
    code: 'AE',
    name: 'United Arab Emirates',
    inText: 'the UAE',
    authority: 'Central Bank of the UAE',
    framework: 'Open Finance Framework',
    state: 'Live',
    covers: ['Bank data', 'Payments', 'Insurance'],
    count: counted('AE'),
    sourceUrl: 'https://rulebook.centralbank.ae/en/rulebook/open-finance-framework-0',
    lon: 54.3,
    lat: 24,
  },
  {
    code: 'BR',
    name: 'Brazil',
    inText: 'Brazil',
    authority: 'Banco Central do Brasil',
    framework: 'Open Finance Brasil',
    state: 'Live',
    covers: ['Bank data', 'Payments', 'Credit', 'Investments'],
    count: counted('BR'),
    sourceUrl: 'https://www.bcb.gov.br/en/financialstability/open_finance',
    lon: -51.9,
    lat: -12.5,
  },
  {
    code: 'AU',
    name: 'Australia',
    inText: 'Australia',
    authority: 'ACCC and Treasury',
    framework: 'Consumer Data Right',
    state: 'Live',
    covers: ['Bank data', 'Energy', 'Non-bank lending'],
    count: counted('AU'),
    sourceUrl: 'https://www.cdr.gov.au/what-is-cdr',
    lon: 134,
    lat: -25.3,
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    inText: 'the UK',
    authority: 'FCA',
    framework: 'UK Open Banking',
    state: 'Live',
    covers: ['Bank data', 'Payments'],
    reported: {
      value: '40.16m',
      noun: 'open banking payments in a month',
      period: 'June 2026, Open Banking Limited',
      sourceUrl: 'https://www.openbanking.org.uk/news/news-type/api-calls/',
    },
    sourceUrl: 'https://www.openbanking.org.uk/',
    lon: -2.5,
    lat: 54,
  },
  {
    code: 'IN',
    name: 'India',
    inText: 'India',
    authority: 'Reserve Bank of India',
    framework: 'Account Aggregator',
    state: 'Live',
    covers: ['Bank data', 'Investments', 'Insurance'],
    reported: {
      value: '372.57m',
      noun: 'accounts linked to date',
      period: 'October 2026, Sahamati',
      sourceUrl:
        'https://sahamati.org.in/samvaad-2026-special-edition-varta-the-sahamati-newsletter/',
    },
    sourceUrl: 'https://sahamati.org.in/',
    lon: 79,
    lat: 20.6,
  },
  {
    code: 'EU',
    name: 'European Union',
    inText: 'the EU',
    authority: 'European Commission, EBA',
    framework: 'PSD2, moving to PSD3 and PSR',
    state: 'Live, rules changing',
    covers: ['Bank data', 'Payments'],
    sourceUrl:
      'https://finance.ec.europa.eu/consumer-finance-and-payments/payment-services/payment-services_en',
    lon: 10,
    lat: 48.5,
  },
  {
    code: 'NZ',
    name: 'New Zealand',
    inText: 'New Zealand',
    authority: 'MBIE',
    framework: 'Customer and Product Data Act',
    state: 'Live since 1 Dec 2025',
    covers: ['Bank data', 'Payments'],
    sourceUrl:
      'https://www.legislation.govt.nz/secondary-legislation/pco-drafted/2025/228/en/latest/',
    lon: 173,
    lat: -41,
  },
  {
    code: 'SA',
    name: 'Saudi Arabia',
    inText: 'Saudi Arabia',
    authority: 'Saudi Central Bank (SAMA)',
    framework: 'Open Banking Framework',
    state: 'Licensing under way',
    covers: ['Bank data', 'Payments'],
    sourceUrl: 'https://www.sama.gov.sa/en-us/mediacenter/news/pages/news-1036.aspx',
    lon: 45.6,
    lat: 21.6,
  },
  {
    code: 'BH',
    name: 'Bahrain',
    inText: 'Bahrain',
    authority: 'Central Bank of Bahrain',
    framework: 'Bahrain Open Banking Framework',
    state: 'Live',
    covers: ['Bank data', 'Payments'],
    sourceUrl:
      'https://cbben.thomsonreuters.com/sites/default/files/net_file_store/Vol_5_Ancillary_OB_May_2024.pdf',
    lon: 50.5,
    lat: 26.1,
  },
  {
    code: 'CA',
    name: 'Canada',
    inText: 'Canada',
    authority: 'Bank of Canada',
    framework: 'Consumer-Driven Banking',
    state: 'Law passed, not live',
    covers: ['Bank data'],
    sourceUrl:
      'https://www.canada.ca/en/department-finance/news/2026/11/canada-takes-next-steps-in-implementing-the-consumer-driven-banking-framework.html',
    lon: -106,
    lat: 55,
  },
  {
    code: 'US',
    name: 'United States',
    inText: 'the US',
    authority: 'CFPB',
    framework: 'Section 1033 rule',
    state: 'Rule under review',
    covers: ['Bank data'],
    sourceUrl:
      'https://www.consumerfinance.gov/rules-policy/rules-under-development/personal-financial-data-rights-reconsideration/',
    lon: -98.6,
    lat: 39.8,
  },
  {
    code: 'CL',
    name: 'Chile',
    inText: 'Chile',
    authority: 'Comisión para el Mercado Financiero (CMF)',
    framework: 'Sistema de Finanzas Abiertas',
    state: 'Rules final, starts July 2027',
    covers: ['Bank data', 'Payments'],
    sourceUrl: 'https://www.cmfchile.cl/portal/prensa/615/w3-article-110881.html',
    lon: -71,
    lat: -33,
  },
];
export const countries = unsorted.sort((a, b) => a.name.localeCompare(b.name));
export const country = (code: string) => countries.find((c) => c.code === code)!;

/** How a request travels. */
export type Kind = 'hub' | 'direct' | 'manager' | 'private';
export const KINDS: Record<Kind, { title: string; text: string }> = {
  hub: {
    title: 'One national hub',
    text: 'Every request passes through one platform, which keeps the record of what the customer agreed to.',
  },
  direct: {
    title: 'Straight to the bank',
    text: 'The app connects to each bank itself. A shared list says who is allowed to ask.',
  },
  manager: {
    title: 'A consent manager',
    text: 'A licensed go-between asks the customer, then carries data it cannot read.',
  },
  private: {
    title: 'Private agreements',
    text: 'No national scheme is in force. Companies sign their own contracts, often through a data aggregator.',
  },
};
export const KIND_OF: Record<string, Kind> = {
  AE: 'hub',
  IN: 'manager',
  US: 'private',
  CA: 'private',
  AU: 'direct',
  BH: 'direct',
  BR: 'direct',
  CL: 'direct',
  EU: 'direct',
  GB: 'direct',
  NZ: 'direct',
  SA: 'direct',
};
export const SHORT: Record<string, string> = { AE: 'UAE', GB: 'UK', EU: 'EU', US: 'US' };
export const shortName = (m: { code: string; name: string }) => SHORT[m.code] ?? m.name;
