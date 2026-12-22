/**
 * Dated rule changes, deadlines and launches in each country, in one list. Cite
 * the authority itself; leave a date out when only the press reports it. The
 * UAE's come from its own calendar.
 */
import { TODAY, changes as uaeChanges } from '../market-changes';

export interface CountryChange {
  code: string;
  date: string;
  text: string;
  source: string;
  href: string;
  /** The source gives a period, not a day. */
  about?: string;
}
export const changes: CountryChange[] = [
  {
    code: 'SA',
    date: '2026-11-30',
    text: 'The Saudi Central Bank licenses NextFin Solutions for finance aggregation.',
    source: 'SAMA',
    href: 'https://sama.gov.sa/en-US/MediaCenter/News/Pages/news-1177.aspx',
  },
  {
    code: 'NZ',
    date: '2026-12-01',
    text: 'Kiwibank is due to share customer data with accredited providers, a year after the four largest banks.',
    source: 'MBIE',
    href: 'https://www.mbie.govt.nz/about/news/regulated-open-banking-gains-momentum',
  },
  {
    code: 'NZ',
    date: '2027-06-01',
    text: 'Banks in the scheme must extend access to nearly all business customers.',
    source: 'MBIE',
    href: 'https://www.mbie.govt.nz/about/news/regulated-open-banking-gains-momentum',
  },
  {
    code: 'AU',
    date: '2026-11-09',
    text: 'The first non-bank lenders must share customer loan data under the Consumer Data Right.',
    source: 'Consumer Data Right',
    href: 'https://www.cdr.gov.au/rollout/cdr-non-bank-lenders-sector',
  },
  {
    code: 'AU',
    date: '2027-05-10',
    text: 'The next group of large non-bank lenders must start sharing customer loan data.',
    source: 'Consumer Data Right',
    href: 'https://www.cdr.gov.au/rollout/cdr-non-bank-lenders-sector',
  },
  {
    code: 'BR',
    date: '2026-10-22',
    text: 'New rules make institutions vet each data partner and ask customers for a separate consent per partner.',
    source: 'Ministério da Fazenda',
    href: 'https://www.gov.br/fazenda/pt-br/composicao/orgaos/orgaos-colegiados/crsfn/acesso-a-informacao/noticias/2026/novas-regras-reforcam-seguranca-e-ampliam-uso-do-open-finance-por-clientes-pessoas-juridicas',
  },
  {
    code: 'BR',
    date: '2026-12-09',
    text: 'A Senate committee approves a legal framework for open finance. The economic affairs committee is next.',
    source: 'Agência Senado',
    href: 'https://www12.senado.leg.br/noticias/materias/2026/12/10/marco-legal-das-financas-abertas-avanca-no-senado',
  },
  {
    code: 'CA',
    date: '2026-11-20',
    text: 'The finance minister designates FDX as the technical standards body for consumer-driven banking.',
    source: 'Government of Canada',
    href: 'https://www.canada.ca/en/department-finance/news/2026/11/canada-takes-next-steps-in-implementing-the-consumer-driven-banking-framework.html',
  },
  {
    code: 'CL',
    date: '2026-11-30',
    text: 'The CMF asks the industry for studies on the cost of answering data requests.',
    source: 'CMF',
    href: 'https://www.cmfchile.cl/portal/prensa/625/w4-article-115287.html',
  },
  {
    code: 'CL',
    date: '2027-01-25',
    text: 'Industry studies are due. They will shape how data-request costs are shared.',
    source: 'CMF',
    href: 'https://www.cmfchile.cl/portal/prensa/625/w4-article-115287.html',
  },
  {
    code: 'CL',
    date: '2027-07-01',
    text: 'The open finance system starts to apply, in stages. The regulator moved the date to July 2027.',
    source: 'CMF',
    href: 'https://www.cmfchile.cl/portal/prensa/615/w3-article-110881.html',
    about: 'July 2027',
  },
  {
    code: 'EU',
    date: '2026-11-04',
    text: 'The Commission lists the FiDA proposal among files it intends to withdraw.',
    source: 'European Commission',
    href: 'https://commission.europa.eu/publications/2027-commission-work-programme-and-annexes_en',
  },
  {
    code: 'EU',
    date: '2026-12-15',
    text: 'Parliament gives PSD3 and the Payment Services Regulation final approval. Member states then get 21 months for most of it.',
    source: 'European Parliament',
    href: 'https://www.europarl.europa.eu/pdfs/news/expert/2026/12/press_release/20261210IPR49330/20261210IPR49330_en.pdf',
  },
  {
    code: 'EU',
    date: '2027-05-04',
    text: 'Six months after the Commission said it intends to withdraw FiDA. A separate decision is still needed.',
    source: 'European Commission',
    href: 'https://commission.europa.eu/publications/2027-commission-work-programme-and-annexes_en',
    about: 'By early May 2027',
  },
  {
    code: 'US',
    date: '2026-08-04',
    text: 'The CFPB sends its revised Section 1033 proposal to White House review. The text is not public yet.',
    source: 'Open Finance OS',
    href: '/news/2026-12-15-cfpb-1033-uae-open-finance-fee-schedule',
  },
  {
    code: 'GB',
    date: '2026-12-18',
    text: 'Open Banking Limited publishes interim guidance on AI agents.',
    source: 'Open Banking Limited',
    href: 'https://www.openbanking.org.uk/news/supporting-the-use-of-ai-agents-in-open-banking/',
  },
  ...uaeChanges.map(({ date, text, source, href, about }) => ({
    code: 'AE',
    date,
    text,
    source,
    href,
    about,
  })),
];
export const upcoming = changes
  .filter((c) => c.date >= TODAY)
  .sort((a, b) => a.date.localeCompare(b.date));
/** Newest first. */
export const past = changes
  .filter((c) => c.date < TODAY)
  .sort((a, b) => b.date.localeCompare(a.date));
/** What to show for a country at a glance: the next date, or else the last one. */
export const headline = (code: string) => {
  const next = upcoming.find((c) => c.code === code);
  return next
    ? { change: next, ahead: true }
    : { change: past.find((c) => c.code === code), ahead: false };
};
