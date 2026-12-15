/**
 * Content for /learn/agentic: what changes when an AI agent uses a customer's
 * bank account through UAE Open Finance.
 *
 * Editorial rule for this page: it describes the published UAE Standards v2.1
 * and the CBUAE Open Finance Regulation, and links outside coverage. It does
 * not assess what the rules lack or say what they should contain. Every
 * mechanism cites a published source by key; sources were last read on
 * `SOURCES_CHECKED`.
 */

export const SOURCES_CHECKED = '14 December 2026';
export const STANDARDS_VERSION = 'v2.1';

export const sources = {
  dataSharing: {
    label: 'Data sharing requirements, v2.1',
    href: 'https://nebras-open-finance.com/tech/tpp-standards/v2.1/banking/data-sharing/requirements',
  },
  singleInstant: {
    label: 'Single instant payment requirements, v2.1',
    href: 'https://nebras-open-finance.com/tech/tpp-standards/v2.1/banking/service-initiation/domestic-payments/single-instant-payment/requirements',
  },
  variableOnDemand: {
    label: 'Variable on demand requirements, v2.1',
    href: 'https://nebras-open-finance.com/tech/tpp-standards/v2.1/banking/service-initiation/domestic-payments/multi-payments/variable-on-demand/requirements',
  },
  paymentType: {
    label: 'Choosing a payment type (Nebras knowledge base)',
    href: 'https://nebras-open-finance.com/knowledge-base/articles/choosing-a-payment-type',
  },
  risk: {
    label: 'Risk information block, v2.1',
    href: 'https://nebras-open-finance.com/tech/tpp-standards/v2.1/banking/service-initiation/personal-identifiable-information/risk',
  },
  regulation: {
    label: 'CBUAE Open Finance Regulation',
    href: 'https://rulebook.centralbank.ae/en/rulebook/open-finance-regulation-0',
  },
} as const;

export type SourceKey = keyof typeof sources;

export const chainNodes = [
  { id: 'customer', short: 'You', label: 'Customer', role: 'Grants consent at the bank' },
  { id: 'agent', short: 'AI', label: 'Agent', role: 'Chat surface, harness and model' },
  { id: 'tpp', short: 'TPP', label: 'Licensed TPP', role: 'Holds the consent and token' },
  { id: 'hub', short: 'Hub', label: 'API Hub', role: 'Stores consents, routes calls' },
  { id: 'bank', short: 'LFI', label: 'Bank', role: 'Holds the account' },
] as const;

export type ChainNodeId = (typeof chainNodes)[number]['id'];

export interface Hop {
  from: ChainNodeId;
  to: ChainNodeId;
  /** What travels on this hop, in the Standards' terms where they apply. */
  carries: string;
  /** True when the UAE Standards do not define this hop. Drawn dashed, no commentary. */
  outsideStandards?: boolean;
  source?: SourceKey;
}

export type EvidenceState = 'yes' | 'partial' | 'none';

export interface Evidence {
  state: EvidenceState;
  headline: string;
  detail: string;
  source?: SourceKey;
  /** Filled from the directory snapshot at build time. */
  directoryFamily?: 'accounts' | 'payments';
}

export interface Rung {
  id: string;
  level: number;
  title: string;
  summary: string;
  mechanism: string;
  description: string;
  activeNodes: ChainNodeId[];
  hops: Hop[];
  bankSees: string;
  accountability: { text: string; source: SourceKey }[];
  evidence: { standards: Evidence; market: Evidence; agent: Evidence };
  demo?: boolean;
}

const tppAccountability: Rung['accountability'] = [
  {
    text: 'A Service Initiation Provider is liable for non-execution or late or defective execution, including authorisation, authentication, accurate recording and secure communication, and carries the burden of proof (Art. 21(2)–(3)).',
    source: 'regulation',
  },
  {
    text: 'The bank is liable for non-execution or late or defective execution, unless the loss came from the TPP’s act or omission (Art. 21(4)).',
    source: 'regulation',
  },
  {
    text: 'Responsibility and liability cannot be transferred to a technical service provider (Art. 2(8)).',
    source: 'regulation',
  },
];

const noAgentEvidence: Evidence = {
  state: 'none',
  headline: 'None found in public sources',
  detail: `No public report of a UAE Open Finance service run by an AI agent at this rung, checked ${SOURCES_CHECKED}.`,
};

export const rungs: Rung[] = [
  {
    id: 'advise',
    level: 0,
    title: 'Advise',
    summary: 'No account access',
    mechanism: 'None',
    description:
      'The agent works only from what the customer types or uploads. Open Finance is not involved, so no consent, token or bank call exists.',
    activeNodes: ['customer', 'agent'],
    hops: [
      {
        from: 'customer',
        to: 'agent',
        carries: 'What the customer tells it',
        outsideStandards: true,
      },
    ],
    bankSees: 'Nothing. The bank is not part of this exchange.',
    accountability: [
      {
        text: 'The Regulation prohibits data scraping (Art. 22).',
        source: 'regulation',
      },
    ],
    evidence: {
      standards: {
        state: 'none',
        headline: 'Not an Open Finance service',
        detail: 'No consent or API is involved.',
      },
      market: {
        state: 'none',
        headline: 'Not tracked here',
        detail: 'General assistants sit outside the directory.',
      },
      agent: {
        state: 'none',
        headline: 'Not tracked here',
        detail: 'Outside the scope of this page.',
      },
    },
  },
  {
    id: 'read',
    level: 1,
    title: 'Read',
    summary: 'Account information consent',
    mechanism: 'Data sharing consent, granted to a licensed TPP',
    description:
      'The customer grants a licensed TPP a data sharing consent with named permissions, such as ReadAccountsBasic, ReadBalances and ReadTransactionsDetail. The agent answers questions from what the TPP retrieves.',
    activeNodes: ['customer', 'agent', 'tpp', 'hub', 'bank'],
    hops: [
      { from: 'customer', to: 'agent', carries: 'Questions in chat', outsideStandards: true },
      { from: 'agent', to: 'tpp', carries: 'The TPP’s own systems', outsideStandards: true },
      {
        from: 'tpp',
        to: 'hub',
        carries: 'Data sharing consent with named permissions; expires in under one year',
        source: 'dataSharing',
      },
      {
        from: 'hub',
        to: 'bank',
        carries: 'Account, balance and transaction calls within the consent',
        source: 'dataSharing',
      },
    ],
    bankSees: 'The TPP, the consent and its permissions.',
    accountability: [
      {
        text: 'An Open Finance provider is liable to the customer for unauthorised access to, or loss of, the customer’s data it holds (Art. 21(1)).',
        source: 'regulation',
      },
      {
        text: 'Data may be used only for the purpose the customer consented to, may not be re-shared or commercialised, and identifying data is destroyed when the purpose ends, subject to retention law (Art. 22).',
        source: 'regulation',
      },
      tppAccountability[2],
    ],
    evidence: {
      standards: {
        state: 'yes',
        headline: `Yes, ${STANDARDS_VERSION} data sharing`,
        detail: 'Consent, permissions and expiry rules are published.',
        source: 'dataSharing',
      },
      market: {
        state: 'partial',
        headline: 'Varies by bank',
        detail: 'banks publish v2.1 account information in the directory',
        directoryFamily: 'accounts',
      },
      agent: noAgentEvidence,
    },
    demo: true,
  },
  {
    id: 'propose',
    level: 2,
    title: 'Propose, customer approves',
    summary: 'Single instant payment consent',
    mechanism: 'Single instant payment consent, authorised by the customer at the bank',
    description:
      'The agent prepares a payment. The TPP creates a single instant payment consent, and the customer reviews and authorises it at the bank before anything moves.',
    activeNodes: ['customer', 'agent', 'tpp', 'hub', 'bank'],
    hops: [
      { from: 'customer', to: 'agent', carries: 'A request to pay', outsideStandards: true },
      { from: 'agent', to: 'tpp', carries: 'The TPP’s own systems', outsideStandards: true },
      {
        from: 'tpp',
        to: 'hub',
        carries: 'Single instant payment consent for one payment',
        source: 'singleInstant',
      },
      {
        from: 'hub',
        to: 'bank',
        carries: 'The customer authorises at the bank; the payment is executed',
        source: 'singleInstant',
      },
    ],
    bankSees: 'The TPP, the consent and the customer’s own authorisation of this payment.',
    accountability: tppAccountability,
    evidence: {
      standards: {
        state: 'yes',
        headline: `Yes, ${STANDARDS_VERSION} single instant payment`,
        detail: 'Published with consent and payment rules.',
        source: 'singleInstant',
      },
      market: {
        state: 'partial',
        headline: 'Varies by bank',
        detail:
          'banks publish v2.1 payments in the directory; support for each payment type is a separate Trust Framework flag',
        directoryFamily: 'payments',
      },
      agent: noAgentEvidence,
    },
  },
  {
    id: 'mandate',
    level: 3,
    title: 'Act within a mandate',
    summary: 'Variable on demand consent with caps',
    mechanism: 'Variable on demand multi-payment consent',
    description:
      'The customer approves caps once at the bank. The TPP then initiates payments inside those caps without the customer present, and the agent sits behind the TPP. The cap period is a window, not a cadence, so the TPP decides when to pay.',
    activeNodes: ['customer', 'agent', 'tpp', 'hub', 'bank'],
    hops: [
      { from: 'customer', to: 'agent', carries: 'Instructions in chat', outsideStandards: true },
      { from: 'agent', to: 'tpp', carries: 'The TPP’s own systems', outsideStandards: true },
      {
        from: 'tpp',
        to: 'hub',
        carries:
          'Variable on demand consent with at least one cap; the Hub checks every POST /payments against the caps',
        source: 'variableOnDemand',
      },
      {
        from: 'hub',
        to: 'bank',
        carries:
          'Payments within the caps; works only where the bank advertises variable on demand support for the beneficiary model',
        source: 'variableOnDemand',
      },
    ],
    bankSees:
      'The TPP and the consent. Each payment’s Risk block carries IsCustomerPresent, defined as false for automated or background payments.',
    accountability: tppAccountability,
    evidence: {
      standards: {
        state: 'yes',
        headline: `Yes, ${STANDARDS_VERSION} multi-payment consents`,
        detail: 'Variable on demand is one of six published multi-payment types.',
        source: 'paymentType',
      },
      market: {
        state: 'partial',
        headline: 'Varies by bank',
        detail:
          'Each bank advertises variable on demand support in the Trust Framework. The public directory snapshot does not show that flag.',
        source: 'variableOnDemand',
      },
      agent: noAgentEvidence,
    },
  },
  {
    id: 'agent-held',
    level: 4,
    title: 'Agent-held mandate',
    summary: 'The agent itself holds the consent',
    mechanism: 'Not among the listed v2.1 consent types',
    description:
      'Each consent type listed in the published v2.1 Standards is granted to a licensed TPP.',
    activeNodes: ['customer', 'agent', 'tpp', 'hub', 'bank'],
    hops: [
      { from: 'customer', to: 'agent', carries: 'Instructions in chat', outsideStandards: true },
      { from: 'agent', to: 'tpp', carries: 'The TPP’s own systems', outsideStandards: true },
      { from: 'tpp', to: 'hub', carries: 'Consents are granted to the TPP', source: 'paymentType' },
      { from: 'hub', to: 'bank', carries: 'As for rungs 1 to 3', source: 'paymentType' },
    ],
    bankSees: 'The TPP and the consent, as at the rungs below.',
    accountability: tppAccountability,
    evidence: {
      standards: {
        state: 'none',
        headline: 'Not in the published Standards',
        detail: `Checked against ${STANDARDS_VERSION}.`,
        source: 'paymentType',
      },
      market: { state: 'none', headline: 'None', detail: 'Nothing to measure.' },
      agent: noAgentEvidence,
    },
  },
];

/** Default rung shown first: the one closest to what people mean by an agent paying. */
export const DEFAULT_RUNG = 'mandate';
