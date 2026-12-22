/**
 * Every dated change the homepage calendar and the UAE page show. Deadlines are
 * written here, from the roadmap. The rest comes from data the site already
 * collects: the directory changelog and Nebras's change registers.
 */
import standards from '../../data/watch/standards-changes.json';
import { getRegistryChangelog, type ChangelogEvent } from './registry-changelog';
import type { StandardsChanges } from './standards-changes';
import { apiFamilyLabel } from './taxonomy';
import { V22_DEADLINE } from './v22-deadline';

/** The day the site was built. It is rebuilt at least once a day. */
export const TODAY = new Date().toISOString().slice(0, 10);

export const TRACKS = [
  'Deadlines',
  'Registrations',
  'APIs published',
  'API Hub',
  'Standards',
] as const;
export type Track = (typeof TRACKS)[number];

export interface MarketChange {
  track: Track;
  date: string;
  /** Three or four words that fit beside the mark. */
  short: string;
  text: string;
  source: string;
  href: string;
  /** Set when one mark stands for several days. */
  about?: string;
}

const deadlines: MarketChange[] = [
  {
    track: 'Deadlines',
    date: '2026-12-31',
    short: 'V2.2 in production',
    text: 'Tier-1 banks and insurers are due to have V2.2 in production. The final publication date is still to be confirmed.',
    source: 'Roadmap v3.0, explained',
    href: V22_DEADLINE.path,
  },
  {
    track: 'Deadlines',
    date: '2027-03-31',
    short: 'V2.2 public go-live',
    text: 'Tier-1 institutions open V2.2 to the public after testing in pairs.',
    source: 'Roadmap v3.0, explained',
    href: V22_DEADLINE.path,
  },
];

const DAY = 86_400_000;
/** Groups items within a week of each other, so close dates share one mark. Oldest first. */
export function byWeek<T extends { date: string }>(items: T[]): T[][] {
  const groups: T[][] = [];
  for (const item of [...items].sort((a, b) => a.date.localeCompare(b.date))) {
    const open = groups.at(-1);
    if (open && Date.parse(item.date) - Date.parse(open[0].date) < 7 * DAY) open.push(item);
    else groups.push([item]);
  }
  return groups;
}

const list = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
const unique = (names: string[]) => [...new Set(names)];
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** Date fields for a group: its last day, and the span when it covers more than one. */
const span = (group: { date: string }[]) => {
  const [from, to] = [group[0].date, group.at(-1)!.date];
  if (from === to) return { date: to };
  const say = (iso: string, options: Intl.DateTimeFormatOptions) =>
    new Date(iso).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  const start = say(from, { day: 'numeric', ...(sameMonth ? {} : { month: 'short' }) });
  return {
    date: to,
    about: `${start} to ${say(to, { day: 'numeric', month: 'short', year: 'numeric' })}`,
  };
};

const DIRECTORY = { source: 'Directory record', href: '/observatory/' };
/** Dates are when a daily reading first saw the change. */
export function directoryChanges(events: ChangelogEvent[]): MarketChange[] {
  const joined = byWeek(events.filter((e) => e.type === 'joined')).map((group): MarketChange => {
    const names = unique(group.map((e) => e.name));
    return {
      track: 'Registrations',
      ...span(group),
      short: names.length === 1 ? names[0] : `${names.length} new`,
      text: `${list(names)} first seen in the production directory.`,
      ...DIRECTORY,
    };
  });
  const apis = byWeek(
    events.filter((e) => e.type === 'went_live' || e.type === 'api_family_added')
  ).map((group): MarketChange => {
    const names = unique(group.map((e) => e.name));
    const servers = unique(group.filter((e) => e.type === 'went_live').map((e) => e.name));
    const families = group
      .filter((e) => e.type === 'api_family_added')
      .map(
        (e) =>
          `${e.name} (${(e.detail ?? '')
            .split(' · ')
            .map((f) => apiFamilyLabel(f))
            .join(', ')})`
      );
    return {
      track: 'APIs published',
      ...span(group),
      short: names.length === 1 ? names[0] : many(names.length, 'institution'),
      text: [
        families.length ? `New API listed for ${list(families)}.` : '',
        servers.length ? `Authorization server first listed for ${list(servers)}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
      ...DIRECTORY,
    };
  });
  return [...joined, ...apis];
}

/** One mark per API Hub release and per day the published standards were corrected. */
export function standardsMarks({ entries }: Pick<StandardsChanges, 'entries'>): MarketChange[] {
  const groups = new Map<string, StandardsChanges['entries']>();
  for (const entry of entries) {
    if (!entry.date) continue;
    const key = `${entry.kind} ${entry.version} ${entry.date}`;
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  return [...groups.values()].map(([first, ...rest]): MarketChange => {
    const n = rest.length + 1;
    const hub = first.kind === 'hub';
    return {
      track: hub ? 'API Hub' : 'Standards',
      date: first.date!,
      short: hub ? `Release ${first.version}` : many(n, 'correction'),
      text: hub
        ? `API Hub release ${first.version} takes effect, with ${many(n, 'change')} in the public release notes.`
        : `${many(n, 'correction')} published for the standards, as ${first.version}.`,
      source: 'See each change',
      href: '/observatory/watch/changes/',
    };
  });
}

export const changes: MarketChange[] = [
  ...deadlines,
  ...directoryChanges(getRegistryChangelog('production')),
  ...standardsMarks(standards as unknown as StandardsChanges),
];

export const upcoming = changes
  .filter((c) => c.date >= TODAY)
  .sort((a, b) => a.date.localeCompare(b.date));
/** Newest first. */
export const past = changes
  .filter((c) => c.date < TODAY)
  .sort((a, b) => b.date.localeCompare(a.date));
/** The next date, or else the last deadline that passed. */
export const nextChange = upcoming[0] ?? past.find((c) => c.track === 'Deadlines') ?? past[0];

/** The calendar runs from five months back to the end of the third month ahead. */
const monthStart = (offset: number) => {
  const [year, month] = TODAY.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + offset, 1)).toISOString().slice(0, 10);
};
export const WINDOW = {
  start: monthStart(-5),
  end: monthStart(4),
  months: Array.from({ length: 9 }, (_, i) => monthStart(i - 5)),
};
/** Changes the calendar has room for; later dates go in its last column. */
export const calendarChanges = changes
  .filter((c) => c.date >= WINDOW.start)
  .sort((a, b) => a.date.localeCompare(b.date));
