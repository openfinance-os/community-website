/** The same job under each market's own name. */
export const TERM_ROWS = [
  { key: 'holder', label: 'Holds the account' },
  { key: 'third', label: 'Asks for access' },
  { key: 'permission', label: 'The customer’s yes' },
  { key: 'payment', label: 'Starts a payment' },
  { key: 'registry', label: 'Lists who is allowed' },
] as const;
export type TermKey = (typeof TERM_ROWS)[number]['key'];
export interface Glossary {
  code: string;
  source: { label: string; href: string };
  /** Someone who works in the market has read these terms. */
  reviewed: boolean;
  terms: Record<TermKey, string>;
}
export const marketTerms: Glossary[] = [
  {
    code: 'AE',
    source: {
      label: 'our UAE glossary',
      href: '/learn/glossary',
    },
    reviewed: true,
    terms: {
      holder: 'LFI (Licensed Financial Institution)',
      third: 'TPP (Third Party Provider)',
      permission: 'Consent',
      payment: 'Service initiation',
      registry: 'Trust Framework directory',
    },
  },
  {
    code: 'GB',
    source: { label: 'Open Banking glossary', href: 'https://www.openbanking.org.uk/glossary/' },
    reviewed: false,
    terms: {
      holder: 'ASPSP, or account provider',
      third: 'AISP or PISP',
      permission: 'Consent',
      payment: 'Payment initiation',
      registry: 'Open Banking Directory',
    },
  },
  {
    code: 'BR',
    source: {
      label: 'Joint Resolution No. 1',
      href: 'https://normativos.bcb.gov.br/Lists/Normativos/Attachments/51028/Res_Conj_0001_v10_P.pdf',
    },
    reviewed: false,
    terms: {
      holder: 'Instituição transmissora de dados',
      third: 'Instituição receptora de dados',
      permission: 'Consentimento',
      payment: 'Iniciação de transação de pagamento',
      registry: 'Diretório de participantes',
    },
  },
  {
    code: 'AU',
    source: { label: 'CDR glossary', href: 'https://www.cdr.gov.au/about/glossary' },
    reviewed: false,
    terms: {
      holder: 'Data holder',
      third: 'Accredited data recipient',
      permission: 'Consent',
      payment: 'Not part of the live scheme',
      registry: 'CDR Register',
    },
  },
  {
    code: 'IN',
    source: {
      label: 'Reserve Bank of India speech',
      href: 'https://www.rbi.org.in/Scripts/BS_SpeechesView.aspx?Id=1124',
    },
    reviewed: false,
    terms: {
      holder: 'FIP (Financial Information Provider)',
      third: 'FIU (Financial Information User)',
      permission: 'Consent artefact',
      payment: 'Separate rail, UPI',
      registry: 'Central Registry, run by Sahamati',
    },
  },
];
