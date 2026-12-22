/**
 * What each country edition shows, and which ones a build contains. A normal
 * build has only the open editions. The private preview is built with
 * PUBLIC_DRAFT_EDITIONS=1 and also has the drafts, each marked as one.
 */
import { changes } from './countries/changes';
import { country, KIND_OF, KINDS, shortName } from './countries/countries';
import { steps } from './countries/history';
import { SHAPES } from './countries/shapes';
import { marketTerms } from './countries/terms';
import { TODAY } from './market-changes';
import { australia, brazil, displayName, uae, type DirectoryEntry } from './market-directories';
import { EDITION_RULES, markets, type Market } from './markets';

export const SHOW_DRAFTS = import.meta.env.PUBLIC_DRAFT_EDITIONS === '1';
export const visibleMarkets = markets.filter((m) => m.open || SHOW_DRAFTS);
export const isVisible = (m: Market) => visibleMarkets.includes(m);

/** Comparing starts with the second edition. */
export const compareOpen = visibleMarkets.length > 1;
/** Explaining one market in another's words starts with the second reviewed glossary. */
export const glossaries = marketTerms.filter((t) => t.reviewed || SHOW_DRAFTS);
export const translateOpen = glossaries.length > 1;

interface Extra {
  /** Where, When and Who in the country's own language. */
  words?: [string, string, string];
  lang?: string;
  dir?: 'rtl';
  /** A name to suggest in the search box. */
  hint: string;
  use: { title: string; text: string; href: string; lang?: string }[];
  /** One per EDITION_RULES entry: what is done, or what is missing. */
  ready: { done: boolean; text: string }[];
}
const guides = {
  title: 'Shared guides',
  text: 'How open finance works, who does what and what to check first.',
  href: '/learn',
};
const extras: Record<string, Extra> = {
  AE: {
    words: ['أين', 'متى', 'من'],
    lang: 'ar',
    dir: 'rtl',
    hint: 'Mashreq',
    use: [
      {
        title: 'Ecosystem Watch',
        text: 'Weekly traffic from the public API Hub logs, and who calls whom.',
        href: '/observatory/watch/',
      },
      {
        title: 'Data Sandbox',
        text: 'Fictional customers with UAE v2.1 account, payment and insurance payloads.',
        href: '/data-sandbox',
      },
      {
        title: 'Back Office',
        text: 'Consents, disputes, reconciliation and reporting after go-live.',
        href: '/back-office',
      },
      {
        title: 'Guides for banks and TPPs',
        text: 'Getting started, API guide, readiness check and glossary.',
        href: '/learn',
      },
      {
        title: 'العربية',
        text: 'The hub and the main guides in Arabic.',
        href: '/ar',
        lang: 'ar',
      },
    ],
    ready: EDITION_RULES.map(() => ({ done: true, text: '' })),
  },
  BR: {
    words: ['Onde', 'Quando', 'Quem'],
    lang: 'pt-BR',
    hint: 'Nubank',
    use: [guides],
    ready: [
      { done: true, text: 'Every date below cites the government, the Senate or the scheme.' },
      { done: true, text: 'The public directory is read with every daily update.' },
      { done: false, text: 'Needs someone who works in Brazil and reads Portuguese.' },
    ],
  },
  AU: {
    hint: 'Macquarie',
    use: [guides],
    ready: [
      { done: true, text: 'Every date below cites the ACCC or the Consumer Data Right.' },
      { done: true, text: 'The public register is read with every daily update.' },
      { done: false, text: 'Needs someone who works in Australia.' },
    ],
  },
};

export type Listed = DirectoryEntry & { href?: string; registered?: string };
/** Names customers know, with the registered name kept for the search. */
const branded = (entries: DirectoryEntry[]): Listed[] =>
  entries.map((e) => ({ ...e, name: displayName(e), registered: e.name }));
const listed: Record<string, Listed[]> = {
  AE: uae.entries,
  BR: branded(brazil.entries),
  AU: branded(australia.entries),
};

const SLOTS = 5;
/** Everything ahead, then the latest that happened, oldest first. */
export function editionDates(code: string) {
  const own = changes.filter((c) => c.code === code);
  const history = steps.filter((s) => s.code === code && !own.some((c) => c.date === s.date));
  const all = [...own, ...history].sort((a, b) => a.date.localeCompare(b.date));
  const ahead = all.filter((d) => d.date >= TODAY).slice(0, SLOTS);
  const room = SLOTS - ahead.length;
  return [...(room ? all.filter((d) => d.date < TODAY).slice(-room) : []), ...ahead];
}

export function edition(market: Market) {
  const { code } = market;
  const list = [...listed[code]].sort((a, b) => a.name.localeCompare(b.name));
  return {
    market,
    country: country(code),
    short: shortName(market),
    ...extras[code],
    dates: editionDates(code),
    list,
    groups: [...new Set(list.flatMap((e) => e.publishes))].sort(),
    shape: SHAPES[code],
    kind: KIND_OF[code],
    route: KINDS[KIND_OF[code]],
  };
}
export type Edition = ReturnType<typeof edition>;
