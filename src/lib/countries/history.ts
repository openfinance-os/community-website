/**
 * How open finance reached each country. `open` means customers can use it.
 * Cite the authority or the scheme. The UAE start is a bank's own statement and
 * the text says so.
 */
export interface Step {
  code: string;
  date: string;
  /** Shown instead of the day when the source gives a month. */
  about?: string;
  state?: 'rules' | 'open';
  text: string;
  source: string;
  href: string;
}
const unsorted: Step[] = [
  {
    code: 'IN',
    date: '2016-09-02',
    state: 'rules',
    text: 'The Reserve Bank of India sets the rules for Account Aggregators.',
    source: 'Ministry of Finance',
    href: 'https://financialservices.gov.in/beta/en/account-aggregator-framework',
  },
  {
    code: 'GB',
    date: '2017-02-02',
    about: 'February 2017',
    state: 'rules',
    text: 'The competition authority orders the nine largest banks to open customer data.',
    source: 'Competition and Markets Authority',
    href: 'https://www.gov.uk/government/news/cma-publishes-findings-of-lessons-learned-review-into-open-banking',
  },
  {
    code: 'GB',
    date: '2018-01-13',
    state: 'open',
    text: 'UK open banking starts with the nine largest banks, in a managed roll-out.',
    source: 'Open Banking Limited',
    href: 'https://www.openbanking.org.uk/news/open-banking-begins-managed-roll/',
  },
  {
    code: 'BH',
    date: '2018-12-11',
    about: 'December 2018',
    state: 'rules',
    text: 'The Central Bank of Bahrain issues its open banking rules.',
    source: 'Central Bank of Bahrain',
    href: 'https://www.cbb.gov.bh/media-center/cbb-launches-the-bahrain-open-banking-framework/',
  },
  {
    code: 'EU',
    date: '2018-03-13',
    about: 'March 2018',
    state: 'rules',
    text: 'Europe publishes the technical rules for access to payment accounts.',
    source: 'European Banking Authority',
    href: 'https://www.eba.europa.eu/sites/default/files/documents/10180/2137845/0f525dc7-0f97-4be7-9ad7-800723365b8e/Opinion%20on%20the%20implementation%20of%20the%20RTS%20on%20SCA%20and%20CSC%20%28EBA-2018-Op-04%29.pdf',
  },
  {
    code: 'EU',
    date: '2019-09-14',
    state: 'open',
    text: 'The access rules apply to banks across the EU.',
    source: 'European Banking Authority',
    href: 'https://www.eba.europa.eu/sites/default/files/documents/10180/2137845/0f525dc7-0f97-4be7-9ad7-800723365b8e/Opinion%20on%20the%20implementation%20of%20the%20RTS%20on%20SCA%20and%20CSC%20%28EBA-2018-Op-04%29.pdf',
  },
  {
    code: 'AU',
    date: '2020-07-01',
    state: 'open',
    text: 'Australia’s major banks start sharing customer data.',
    source: 'Consumer Data Right',
    href: 'https://www.cdr.gov.au/news/media-releases/consumer-data-right-goes-live-data-sharing',
  },
  {
    code: 'BH',
    date: '2020-10-28',
    state: 'open',
    text: 'Bahrain launches its Open Banking Framework.',
    source: 'Central Bank of Bahrain',
    href: 'https://www.cbb.gov.bh/media-center/cbb-launches-the-bahrain-open-banking-framework/',
  },
  {
    code: 'BR',
    date: '2021-02-01',
    state: 'rules',
    text: 'Brazil’s first phase opens product and branch information.',
    source: 'Open Finance Brasil',
    href: 'https://openfinancebrasil.org.br/2021/01/21/implementacao-do-open-banking-no-brasil/',
  },
  {
    code: 'BR',
    date: '2021-08-13',
    state: 'open',
    text: 'Brazilian customers can start to share their data between institutions, in stages.',
    source: 'Government of Brazil',
    href: 'https://www.gov.br/pt-br/noticias/financas-impostos-e-gestao-publica/2021/08/tem-inicio-nova-fase-do-open-banking-no-brasil',
  },
  {
    code: 'IN',
    date: '2021-09-02',
    state: 'open',
    text: 'India’s Account Aggregator framework is launched.',
    source: 'Ministry of Finance',
    href: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2162953',
  },
  {
    code: 'SA',
    date: '2022-11-02',
    about: 'November 2022',
    state: 'rules',
    text: 'Saudi Arabia issues its Open Banking Framework, starting with account data.',
    source: 'SAMA',
    href: 'https://www.sama.gov.sa/en-us/mediacenter/news/pages/news-794.aspx',
  },
  {
    code: 'AU',
    date: '2022-11-15',
    about: 'November 2022',
    text: 'Australia adds energy to the Consumer Data Right.',
    source: 'ACCC',
    href: 'https://www.accc.gov.au/by-industry/banking-and-finance/the-consumer-data-right',
  },
  {
    code: 'AE',
    date: '2024-04-15',
    state: 'rules',
    text: 'The UAE’s first Open Finance Regulation takes effect.',
    source: 'CBUAE Rulebook',
    href: 'https://rulebook.centralbank.ae/en/rulebook/open-finance-regulation',
  },
  {
    code: 'SA',
    date: '2024-09-02',
    text: 'Saudi Arabia adds payment initiation to its framework.',
    source: 'SAMA',
    href: 'https://www.sama.gov.sa/en-US/MediaCenter/News/pages/news-1036.aspx',
  },
  {
    code: 'US',
    date: '2024-10-22',
    state: 'rules',
    text: 'The US consumer bureau finalises its data access rule. It is now being rewritten.',
    source: 'CFPB',
    href: 'https://www.consumerfinance.gov/archive/newsroom/cfpb-finalizes-personal-financial-data-rights-rule-to-boost-competition-protect-privacy-and-give-families-more-choice-in-financial-services/',
  },
  {
    code: 'AE',
    date: '2025-07-10',
    text: 'The Central Bank of the UAE issues the Open Finance Regulation now in force.',
    source: 'CBUAE Rulebook',
    href: 'https://rulebook.centralbank.ae/en/rulebook/open-finance-regulation-0',
  },
  {
    code: 'NZ',
    date: '2025-12-01',
    state: 'open',
    text: 'New Zealand’s four largest banks start sharing data under the new law.',
    source: 'MBIE',
    href: 'https://www.mbie.govt.nz/about/news/open-banking-regulations-now-in-force',
  },
  {
    code: 'AE',
    date: '2025-12-23',
    about: 'December 2025',
    state: 'open',
    text: 'The first UAE bank says it is fully live. Our own daily record starts the same month.',
    source: 'Commercial Bank of Dubai',
    href: 'https://www.zawya.com/press-release/companies-news/commercial-bank-of-dubai-sets-new-benchmark-as-uaes-first-bank-to-fully-activate-open-finance-for-customers-eurjascu',
  },
  {
    code: 'AU',
    date: '2026-11-09',
    text: 'Australia adds the first non-bank lenders.',
    source: 'Consumer Data Right',
    href: 'https://www.cdr.gov.au/rollout/cdr-non-bank-lenders-sector',
  },
  {
    code: 'CA',
    date: '2026-11-20',
    state: 'rules',
    text: 'Canada names the body that will set its technical standard.',
    source: 'Government of Canada',
    href: 'https://www.canada.ca/en/department-finance/news/2026/11/canada-takes-next-steps-in-implementing-the-consumer-driven-banking-framework.html',
  },
  {
    code: 'EU',
    date: '2026-12-15',
    text: 'Parliament approves PSD3 and the Payment Services Regulation.',
    source: 'European Parliament',
    href: 'https://www.europarl.europa.eu/pdfs/news/expert/2026/12/press_release/20261210IPR49330/20261210IPR49330_en.pdf',
  },
  {
    code: 'AE',
    date: '2027-03-31',
    text: 'The largest UAE institutions are due to open V2.2 to the public.',
    source: 'Roadmap v3.0',
    href: '/learn/uae-open-finance-v2-2-deadline',
  },
  {
    code: 'NZ',
    date: '2027-06-01',
    text: 'New Zealand’s banks are due to extend access to nearly all businesses.',
    source: 'MBIE',
    href: 'https://www.mbie.govt.nz/about/news/regulated-open-banking-gains-momentum',
  },
  {
    code: 'CL',
    date: '2027-07-01',
    about: 'July 2027',
    state: 'open',
    text: 'Chile’s open finance system is due to start, in stages.',
    source: 'CMF',
    href: 'https://www.cmfchile.cl/portal/prensa/615/w3-article-110881.html',
  },
];
export const steps = [...unsorted].sort((a, b) => a.date.localeCompare(b.date));
