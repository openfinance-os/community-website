/**
 * The standards changes page (/observatory/watch/changes/): types for
 * data/watch/standards-changes.json, a shape check the sync job runs before it
 * commits, and the filter the page applies in the browser.
 *
 * The data file is written by scripts/build-standards-changes.ts from Nebras's
 * registers. Everything a reader sees as Nebras's words is copied from there.
 */
import { FAMILIES, type FamilyKey, type Role } from './standards-families';

export type Kind = 'hub' | 'errata' | 'v22';

export interface Entry {
  /** Nebras's anchor for hub and errata entries; changeId + title for v2.2 changes. */
  id: string;
  kind: Kind;
  /** API Hub release, errata id, or the release candidate that first carried the change. */
  version: string;
  /** Effective date (hub), date merged to api-specs (errata), or null (v2.2). */
  date: string | null;
  title: string;
  /** Nebras's impact (hub) or summary (errata, v2.2) text, verbatim. */
  text: string;
  textLabel: 'Impact' | 'Summary';
  audience: Role[];
  /** 'nebras' = Nebras's audience field; 'specs' = our inference from the specs touched. */
  audienceSource: 'nebras' | 'specs';
  families: FamilyKey[];
  specs: string[];
  endpoints: string[];
  /** Roles Nebras's impact text says need make no change. */
  noChangeFor: Role[];
  sandboxOnly: boolean;
  category?: string;
  url: string;
}

export interface StandardsChanges {
  source: { repo: string; sha: string; committed: string };
  /** Versions a reader can say they are on, oldest first. */
  baselines: string[];
  hubReleases: { release: string; date: string | null }[];
  entries: Entry[];
}

const NEBRAS = 'https://nebras-open-finance.com/';
const KINDS: Kind[] = ['hub', 'errata', 'v22'];
const FAMILY_KEYS = new Set<string>(FAMILIES.map((f) => f.key));
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Problems with a standards-changes document; empty when it is fit to publish. */
export function validateStandardsChanges(doc: unknown): string[] {
  const out: string[] = [];
  const d = doc as StandardsChanges;
  if (!d || typeof d !== 'object') return ['document is not an object'];
  if (
    !d.source ||
    !/^[0-9a-f]{40}$/.test(String(d.source.sha)) ||
    !ISO.test(String(d.source.committed))
  )
    out.push('source must carry a 40-char sha and an ISO commit date');
  if (d.source?.repo !== 'https://github.com/Nebras-Open-Finance/community-standards')
    out.push('source.repo is not the Nebras community-standards repository');
  if (!Array.isArray(d.baselines) || d.baselines[0] !== 'v2.1-final')
    out.push('baselines must start with v2.1-final');
  if (!Array.isArray(d.hubReleases)) out.push('hubReleases missing');
  if (!Array.isArray(d.entries) || d.entries.length === 0) return [...out, 'no entries'];
  const ids = new Set<string>();
  d.entries.forEach((e, i) => {
    const at = `entries[${i}] (${e?.id})`;
    if (!e || typeof e !== 'object') return out.push(`${at} is not an object`);
    if (typeof e.id !== 'string' || !/^[a-z0-9.-]+$/.test(e.id)) out.push(`${at} id is not a slug`);
    if (ids.has(`${e.kind}:${e.id}`)) out.push(`${at} duplicate id`);
    ids.add(`${e.kind}:${e.id}`);
    if (!KINDS.includes(e.kind)) out.push(`${at} kind ${e.kind}`);
    for (const k of ['version', 'title', 'text'] as const)
      if (typeof e[k] !== 'string' || !e[k].trim()) out.push(`${at} ${k} is empty`);
    if (e.date !== null && !ISO.test(String(e.date))) out.push(`${at} date ${e.date} is not ISO`);
    if (
      !Array.isArray(e.audience) ||
      !e.audience.length ||
      e.audience.some((r) => r !== 'tpp' && r !== 'lfi')
    )
      out.push(`${at} audience ${JSON.stringify(e.audience)}`);
    if (e.audienceSource !== 'nebras' && e.audienceSource !== 'specs')
      out.push(`${at} audienceSource`);
    if (e.audienceSource === 'specs' && e.noChangeFor?.length)
      out.push(`${at} an inferred audience can never be marked no-change`);
    if (!Array.isArray(e.noChangeFor) || e.noChangeFor.some((r) => !e.audience.includes(r)))
      out.push(`${at} noChangeFor names a role outside the audience`);
    if (
      !Array.isArray(e.families) ||
      !e.families.length ||
      e.families.some((f) => !FAMILY_KEYS.has(f))
    )
      out.push(`${at} families ${JSON.stringify(e.families)}`);
    if (!Array.isArray(e.endpoints) || e.endpoints.some((x) => typeof x !== 'string'))
      out.push(`${at} endpoints`);
    let url: URL | null = null;
    try {
      url = new URL(e.url);
    } catch {
      /* reported below */
    }
    if (!url || !e.url.startsWith(NEBRAS) || url.protocol !== 'https:')
      out.push(`${at} url is not on ${NEBRAS}`);
    if (e.kind !== 'hub' && !d.baselines.includes(e.version))
      out.push(`${at} version ${e.version} is not a listed baseline`);
  });
  return out;
}

export type RoleFilter = Role | 'all';

export interface FilterState {
  role: RoleFilter;
  /** Index into baselines: entries at or before it are already in the reader's build. */
  from: number;
  /** Last API Hub release the reader has checked; '' = none. */
  hub: string;
  family: FamilyKey | '';
  hideNoChange: boolean;
}

export const DEFAULT_STATE: FilterState = {
  role: 'all',
  from: 0,
  hub: '',
  family: '',
  hideNoChange: false,
};

/** API Hub releases are "YYYY.N.N.N"; compare numerically. */
export function compareRelease(a: string, b: string) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/** Is the entry new to the reader, before the family and no-change filters? */
export function inScope(e: Entry, s: FilterState, baselines: string[]) {
  if (s.role !== 'all' && !e.audience.includes(s.role)) return false;
  if (e.kind === 'hub') return !s.hub || compareRelease(e.version, s.hub) > 0;
  return baselines.indexOf(e.version) > s.from;
}

/**
 * Nebras says this entry needs no change from the reader. With "Both", only
 * when it says so for every side it names; an inferred audience never counts.
 */
export function isNoChange(e: Entry, role: RoleFilter) {
  if (e.audienceSource !== 'nebras' || !e.noChangeFor.length) return false;
  if (role === 'all') return e.audience.every((r) => e.noChangeFor.includes(r));
  return e.noChangeFor.includes(role);
}

export function isVisible(e: Entry, s: FilterState, baselines: string[]) {
  if (!inScope(e, s, baselines)) return false;
  if (s.hideNoChange && isNoChange(e, s.role)) return false;
  return !s.family || e.families.includes(s.family);
}

/** Read filter state from a query string, dropping values the data does not know. */
export function parseState(
  query: string,
  doc: Pick<StandardsChanges, 'baselines' | 'hubReleases'>
): FilterState {
  const p = new URLSearchParams(query);
  const role = p.get('role');
  const from = doc.baselines.indexOf(p.get('from') ?? '');
  const hub = p.get('hub') ?? '';
  const fam = p.get('family') ?? '';
  return {
    role: role === 'tpp' || role === 'lfi' ? role : 'all',
    from: from > 0 ? from : 0,
    hub: doc.hubReleases.some((r) => r.release === hub) ? hub : '',
    family: FAMILY_KEYS.has(fam) ? (fam as FamilyKey) : '',
    hideNoChange: p.get('hide') === 'nochange',
  };
}

/** The query string for a state, leaving out defaults so links stay short. */
export function stateToQuery(s: FilterState, baselines: string[]) {
  const p = new URLSearchParams();
  if (s.role !== 'all') p.set('role', s.role);
  if (s.from > 0) p.set('from', baselines[s.from]);
  if (s.hub) p.set('hub', s.hub);
  if (s.family) p.set('family', s.family);
  if (s.hideNoChange) p.set('hide', 'nochange');
  const q = p.toString();
  return q ? `?${q}` : '';
}
