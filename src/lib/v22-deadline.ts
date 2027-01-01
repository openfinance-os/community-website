/**
 * Copy for the V2.2 deadline explainer, in two versions: `V22_DEADLINE` until the Tier-1 deadline,
 * `V22_DEADLINE_PASSED` after it. Pages call `v22Deadline()`, which picks one at build time. The
 * daily data commits rebuild the site, so the switch needs nobody to publish it.
 *
 * The later version says only that the date has passed. No public source says which institutions
 * met it, so neither does the page.
 *
 * Dates are taken from Roadmap v3.0 (published 25 March 2026) and nowhere else. The state of the
 * standards after the deadline comes from Nebras's standards site, with the day it was checked.
 * https://openfinanceuae.atlassian.net/wiki/spaces/OF/pages/6259008/Roadmap
 */
export const V22_DEADLINE = {
  path: '/learn/uae-open-finance-v2-2-deadline/',
  ogPath: '/learn/uae-open-finance-v2-2-deadline/og.png',
  title: 'UAE Open Finance V2.2: the 31 Dec 2026 Tier-1 deadline explained',
  description:
    'What the 31 Dec 2026 Tier-1 deadline and the 31 Mar 2027 public go-live mean for banks, insurers, TPPs and merchants in UAE Open Finance.',
  searchDescription:
    'Tier-1 production release, public go-live after buddy testing, and a V2.2 publication date that is still TBC.',
  sourceUrl: 'https://openfinanceuae.atlassian.net/wiki/spaces/OF/pages/6259008/Roadmap',
  sourceLabel: 'Roadmap v3.0, published 25 March 2026',
  moreSources: [] as readonly { label: string; href: string }[],
  kicker: 'Learn / UAE Open Finance',
  lead: 'A bank, an insurer, a licensed app and a merchant are all waiting on one release. The roadmap already names when Tier-1 institutions must ship it, and when customers can use it. The standards themselves are still to be published.',
  story: [
    'Picture a shop that wants a customer to pay from a bank account, or to see an insurance quote, without starting from a blank form. The bank or insurer has to open that service. The TPP, the licensed app in the middle, has to be ready when the service opens. UAE Open Finance is how that handoff is supposed to work.',
    'The next version of the standards is V2.2, and the matching API Hub release is V9. The roadmap describes the banking work as "Uplift to V2.2 Final of the Standards (To be Published Shortly)." Insurers are on an uplift to V2.2 Final of the Standards too, written there as standards alignment for open insurance. The publication date for V2.2 and for API Hub V9 is TBC.',
    'A TBC publication date means the contract is still ahead of the teams who have to build it. The deadline is already written down. The text of the standards is not.',
  ],
  datesIntro:
    'For Tier-1 banks and insurers, the roadmap then separates a production release from a public launch.',
  dates: [
    {
      kicker: 'Tier-1 production release',
      figure: '31 December 2026',
      detail:
        'The CBUAE-regulated LFI release deadline. Tier-1 banks and insurers must release the standards into production. The roadmap names LFIs as the accountable party, and it also asks TPPs to finish the development that follows publication and to release that work into production.',
    },
    {
      kicker: 'Tier-1 public go-live',
      figure: '31 March 2027',
      detail:
        'The LFI and TPP public go-live, after buddy testing. Between the production release and this date, banks, insurers and TPPs test the live service together. This is the day the functionality is meant to be available to customers.',
    },
  ],
  afterDates:
    'For Tier-1 insurers the uplift is set for individual customers. For Tier-1 banks it covers individual, SME and corporate customers. Tier-2 firms are on the same V2.2 uplift, with later deadlines. Those dates stay in the roadmap. They are not listed here, so a Tier-2 plan is not quietly copied from the Tier-1 calendar.',
  partiesHeading: 'What the dates mean in practice',
  parties: [
    {
      title: 'Banks and insurers',
      body: 'The build window opens when V2.2 is published, and the Tier-1 production release is 31 December 2026. Releasing into production is the institution shipping the standards on the live platform. Opening the service to customers comes later, once buddy testing is done.',
    },
    {
      title: 'TPPs',
      body: 'The roadmap names LFIs as the accountable party for the production deadline. It still gives TPPs a job: finish the development that follows publication, release that work into production with the institutions, and complete buddy testing before the public go-live on 31 March 2027.',
    },
    {
      title: 'Merchants',
      body: 'The roadmap assigns these deadlines to LFIs and TPPs. A merchant payment or quote on V2.2 waits on those parties finishing buddy testing. For Tier-1 coverage, the public date to plan around is 31 March 2027. A Tier-2 firm is on a later deadline.',
    },
  ],
  faqHeading: 'Questions people ask',
  faqs: [
    {
      question: 'When is V2.2 published?',
      answer:
        'The publication date is TBC. Roadmap v3.0 marks both V2.2 and API Hub V9 as to be confirmed, and it describes the banking uplift as "Uplift to V2.2 Final of the Standards (To be Published Shortly)."',
    },
    {
      question: 'What happens on 31 December 2026?',
      answer:
        'For Tier-1 banks and insurers, that is the CBUAE-regulated LFI release deadline. Those institutions must have released the standards into production. Customers are meant to meet the service at the later public go-live.',
    },
    {
      question: 'When can customers use it?',
      answer:
        'Public go-live for Tier-1 banks, insurers and TPPs is 31 March 2027, after buddy testing in production. That is the date the roadmap sets for releasing the functionality to customers.',
    },
    {
      question: 'Do Tier-2 firms use the same dates?',
      answer:
        'Tier-2 firms have later deadlines for this uplift. Read those dates in the roadmap rather than borrowing the Tier-1 calendar.',
    },
    {
      question: 'Is this an official CBUAE page?',
      answer:
        'This is a community explainer. The dates and the TBC publication status come from Roadmap v3.0, published 25 March 2026. Check that page before you treat a deadline as final.',
    },
  ],
  sourceHeading: 'Official source',
  sourceIntro:
    'These dates are taken from the public roadmap. This page does not add deadlines of its own.',
  newsletter: {
    heading: 'Hear when the publication date lands',
    body: 'V2.2 is still TBC. The weekly briefing follows UAE Open Finance as the roadmap moves.',
    action: 'Subscribe to the weekly briefing',
    href: '/newsletter',
  },
  callout: {
    kicker: 'A deadline worth reading closely',
    body: 'For Tier-1 banks and insurers, the production release deadline is 31 December 2026. Public go\u2011live, after buddy testing, is 31 March 2027. The V2.2 publication date is still TBC.',
    action: 'Read the explainer',
  },
  ogLines: ['UAE Open Finance V2.2:', 'the 31 Dec 2026 Tier-1', 'deadline explained'],
  ogSubtitle: 'Tier-1 public go-live, after buddy testing, is 31 March 2027.',
} as const;

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Widen<U>[]
    : { readonly [K in keyof T]: Widen<T[K]> };

export type V22Copy = Widen<typeof V22_DEADLINE>;

export const V22_DEADLINE_PASSED: V22Copy = {
  ...V22_DEADLINE,
  searchDescription:
    'The Tier-1 production deadline has passed. Public go-live after buddy testing is next, and the V2.2 publication date is TBC in the roadmap.',
  moreSources: [
    {
      label: 'V2.2 release candidate, on the Nebras standards site',
      href: 'https://nebras-open-finance.com/tech/tpp-standards/v2.2-rc2/banking/service-initiation/domestic-payments/multi-payments/variable-periodic-schedule/api-guide',
    },
  ],
  lead: 'The Tier-1 production deadline for V2.2 passed on 31 December 2026 without a final V2.2 standard in the public sources we checked on 1 January 2027. The next date in the roadmap is the public go-live on 31 March 2027, when customers are meant to be able to use it.',
  story: [
    V22_DEADLINE.story[0],
    V22_DEADLINE.story[1],
    'On 1 January 2027, the Nebras standards site offered V2.2 only as a release candidate, v2.2-rc2. It says the candidate "is not ratified and MUST NOT be used for production", and it lists V2.1 as the current version. The roadmap had not changed since 25 March 2026, and we found no public notice that moves the deadline.',
    'The roadmap does not say which institutions met that deadline, and this page does not guess.',
  ],
  datesIntro:
    'For Tier-1 banks and insurers, the roadmap separates a production release from a public launch. The first date has passed. The second is still ahead.',
  dates: [
    {
      kicker: 'Tier-1 production release (passed)',
      figure: '31 December 2026',
      detail:
        'The CBUAE-regulated LFI release deadline. Tier-1 banks and insurers had to release the standards into production by this date. The roadmap names LFIs as the accountable party, and it also asks TPPs to finish the development that follows publication and to release that work into production.',
    },
    {
      kicker: 'Tier-1 public go-live (next)',
      figure: '31 March 2027',
      detail:
        'The LFI and TPP public go-live, after buddy testing. Until this date, the roadmap has banks, insurers and TPPs test the live service together. This is the day the functionality is meant to be available to customers.',
    },
  ],
  parties: [
    {
      title: 'Banks and insurers',
      body: 'The Tier-1 production release was due by 31 December 2026. Releasing into production is the institution shipping the standards on the live platform. Opening the service to customers comes later, once buddy testing is done, and the roadmap sets 31 March 2027 for that.',
    },
    {
      title: 'TPPs',
      body: 'The roadmap names LFIs as the accountable party for the production deadline. It still gives TPPs a job: finish the development that follows publication, release that work into production with the institutions, and complete buddy testing before the public go-live on 31 March 2027.',
    },
    V22_DEADLINE.parties[2],
  ],
  faqs: [
    {
      question: 'Is V2.2 published?',
      answer:
        'Only as a release candidate, v2.2-rc2, when we checked on 1 January 2027. Nebras says it must not be used for production, and V2.1 is the current version. Roadmap v3.0 lists the publication date of the final version as TBC.',
    },
    {
      question: 'What happened on 31 December 2026?',
      answer:
        'For Tier-1 banks and insurers, that was the CBUAE-regulated LFI release deadline: the date by which they had to release the standards into production. The roadmap does not report who met it. Customers are meant to meet the service at the later public go-live.',
    },
    ...V22_DEADLINE.faqs.slice(2),
  ],
  sourceHeading: 'Official sources',
  sourceIntro:
    'The dates come from the public roadmap, and the state of V2.2 from the Nebras standards site. This page does not add deadlines of its own.',
  newsletter: {
    ...V22_DEADLINE.newsletter,
    body: 'The final V2.2 is still to come. The weekly briefing follows UAE Open Finance as the roadmap moves.',
  },
  callout: {
    kicker: 'The next V2.2 date',
    body: 'For Tier-1 banks and insurers, the production release deadline passed on 31 December 2026. Public go\u2011live, after buddy testing, is 31 March 2027. The roadmap still lists the V2.2 publication date as TBC.',
    action: 'Read the explainer',
  },
};

/** Midnight in Dubai (UTC+4, no daylight saving) at the end of 31 December 2026. */
export const V22_DEADLINE_PASSED_FROM = new Date('2027-01-01T00:00:00+04:00');

export function v22DeadlinePassed(at: Date = new Date()): boolean {
  return at.getTime() >= V22_DEADLINE_PASSED_FROM.getTime();
}

export function v22Deadline(at: Date = new Date()): V22Copy {
  return v22DeadlinePassed(at) ? V22_DEADLINE_PASSED : V22_DEADLINE;
}

interface V22SchemaInput {
  pageUrl: string;
  imageUrl: string;
  publisherUrl: string;
  publisherLogo: string;
}

/** Article and FAQPage JSON-LD. Both use the page title. */
export function v22StructuredData(input: V22SchemaInput, copy: V22Copy = v22Deadline()) {
  const { pageUrl, imageUrl, publisherUrl, publisherLogo } = input;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: copy.title,
        name: copy.title,
        description: copy.description,
        image: [imageUrl],
        inLanguage: 'en',
        isAccessibleForFree: true,
        author: {
          '@type': 'Organization',
          name: 'Open Finance OS',
          url: publisherUrl,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Open Finance OS',
          url: publisherUrl,
          logo: {
            '@type': 'ImageObject',
            url: publisherLogo,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': pageUrl,
          name: copy.title,
          url: pageUrl,
        },
        url: pageUrl,
      },
      {
        '@type': 'FAQPage',
        name: copy.title,
        description: copy.description,
        url: pageUrl,
        mainEntity: copy.faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
}
