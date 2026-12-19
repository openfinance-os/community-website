import { describe, expect, it } from 'vitest';
import data from '../../../data/watch/standards-changes.json';
import {
  DEFAULT_STATE,
  compareRelease,
  isNoChange,
  isVisible,
  parseState,
  stateToQuery,
  validateStandardsChanges,
  type Entry,
  type StandardsChanges,
} from '../standards-changes';
import {
  AREA_FAMILY,
  FAMILIES,
  SPEC_FAMILY,
  familiesFor,
  noChangeFor,
  rolesFromSpecs,
  rolesOf,
  sandboxOnly,
  specKey,
} from '../standards-families';

const doc = data as StandardsChanges;

const entry = (over: Partial<Entry>): Entry => ({
  id: 'x',
  kind: 'hub',
  version: '2026.19.0',
  date: '2026-06-09',
  title: 'T',
  text: 'S',
  textLabel: 'Impact',
  audience: ['tpp'],
  audienceSource: 'nebras',
  families: ['data'],
  specs: [],
  endpoints: [],
  noChangeFor: [],
  sandboxOnly: false,
  url: 'https://nebras-open-finance.com/x',
  ...over,
});

describe('standards-changes data file', () => {
  it('passes the publish check', () => {
    expect(validateStandardsChanges(doc)).toEqual([]);
  });

  it('maps every spec Nebras names to a family', () => {
    const specs = new Set(doc.entries.flatMap((e) => e.specs).map(specKey));
    expect([...specs].filter((s) => !SPEC_FAMILY[s])).toEqual([]);
  });

  it('tags Account Opening entries with the acct family', () => {
    const tagged = doc.entries.filter((e) =>
      e.specs.some((s) => specKey(s) === 'account-opening-service-initiation')
    );
    expect(tagged.length).toBeGreaterThan(0);
    for (const e of tagged) expect(e.families).toContain('acct');
  });

  it('never marks an inferred audience as no change', () => {
    for (const e of doc.entries.filter((x) => x.audienceSource === 'specs'))
      expect(e.noChangeFor).toEqual([]);
  });

  it('lists baselines oldest first and every non-hub version among them', () => {
    expect(doc.baselines[0]).toBe('v2.1-final');
    for (const e of doc.entries.filter((x) => x.kind !== 'hub'))
      expect(doc.baselines).toContain(e.version);
  });
});

describe('validateStandardsChanges', () => {
  it('rejects links off the Nebras site and unknown families', () => {
    const bad = {
      ...doc,
      entries: [
        entry({ url: 'https://evil.example/' }),
        entry({ id: 'y', families: ['nope' as never] }),
      ],
    };
    const p = validateStandardsChanges(bad);
    expect(p.some((x) => x.includes('url is not on'))).toBe(true);
    expect(p.some((x) => x.includes('families'))).toBe(true);
  });

  it('rejects a no-change role outside the audience', () => {
    const p = validateStandardsChanges({ ...doc, entries: [entry({ noChangeFor: ['lfi'] })] });
    expect(p.some((x) => x.includes('outside the audience'))).toBe(true);
  });
});

describe('register rules', () => {
  it('reads Nebras audiences', () => {
    expect(rolesOf('Both')).toEqual(['tpp', 'lfi']);
    expect(rolesOf('LFI')).toEqual(['lfi']);
    expect(() => rolesOf('Everyone')).toThrow();
  });

  it('infers errata audience from the specs touched', () => {
    expect(rolesFromSpecs(['uae-ozone-connect-bank-data-sharing-openapi'])).toEqual(['lfi']);
    expect(rolesFromSpecs(['uae-api-hub-consent-manager-openapi'])).toEqual(['lfi']);
    expect(
      rolesFromSpecs(['uae-bank-initiation-openapi', 'uae-ozone-connect-insurance-openapi'])
    ).toEqual(['tpp', 'lfi']);
  });

  it('scopes "no change required" to the side Nebras names', () => {
    expect(noChangeFor('No TPP changes are required.', ['tpp', 'lfi'])).toEqual(['tpp']);
    expect(noChangeFor('No TPP or LFI action is required.', ['tpp', 'lfi'])).toEqual([
      'tpp',
      'lfi',
    ]);
    expect(noChangeFor('No consumer changes are required.', ['tpp', 'lfi'])).toEqual([
      'tpp',
      'lfi',
    ]);
    expect(noChangeFor('No real-world impact — a tightening.', ['tpp'])).toEqual(['tpp']);
    expect(noChangeFor('No LFI changes are required.', ['tpp'])).toEqual([]);
    expect(noChangeFor('TPPs MUST send the header.', ['tpp'])).toEqual([]);
  });

  it('flags sandbox-only releases from Nebras text', () => {
    expect(sandboxOnly('Applies to the Sandbox. Production behaviour is unchanged.')).toBe(true);
    expect(sandboxOnly('Applies to the Sandbox and TPP Interface.')).toBe(false);
  });

  it('groups specs into families, with area and cross-cutting fallbacks', () => {
    expect(familiesFor(['uae-fx-service-initiation-openapi'])).toEqual(['fx']);
    expect(familiesFor([], ['Service Initiation', 'Tokens & Authorization'])).toEqual([
      'pay',
      'consent',
    ]);
    expect(familiesFor([], ['Sandbox'])).toEqual(['xcut']);
    expect(FAMILIES.map((f) => f.label)).toContain('FX & Remittance');
  });

  it('maps Account Opening as its own family, not Products & Leads', () => {
    expect(SPEC_FAMILY['account-opening-service-initiation']).toBe('acct');
    expect(familiesFor(['uae-account-opening-service-initiation-openapi'])).toEqual(['acct']);
    expect(familiesFor([], ['Account Opening'])).toEqual(['acct']);
    expect(AREA_FAMILY['Account Opening']).toBe('acct');
    expect(FAMILIES.map((f) => f.key)).toContain('acct');
    expect(FAMILIES.map((f) => f.label)).toContain('Account Opening');
  });
});

describe('filters', () => {
  const baselines = [
    'v2.1-final',
    'v2.1-errata1',
    'v2.1-errata2',
    'v2.1-errata3',
    'v2.2-rc1',
    'v2.2-rc2',
  ];

  it('compares API Hub releases numerically', () => {
    expect(compareRelease('2026.22.0', '2026.13.1')).toBeGreaterThan(0);
    expect(compareRelease('2026.9.0', '2026.13.1')).toBeLessThan(0);
  });

  it('shows only what is newer than the reader’s baseline and hub release', () => {
    const s = { ...DEFAULT_STATE, from: 4, hub: '2026.19.0' };
    expect(isVisible(entry({ kind: 'v22', version: 'v2.2-rc1' }), s, baselines)).toBe(false);
    expect(isVisible(entry({ kind: 'v22', version: 'v2.2-rc2' }), s, baselines)).toBe(true);
    expect(isVisible(entry({ kind: 'errata', version: 'v2.1-errata3' }), s, baselines)).toBe(false);
    expect(isVisible(entry({ version: '2026.19.0' }), s, baselines)).toBe(false);
    expect(isVisible(entry({ version: '2026.22.0' }), s, baselines)).toBe(true);
  });

  it('filters by role and family', () => {
    const lfi = { ...DEFAULT_STATE, role: 'lfi' as const };
    expect(isVisible(entry({ audience: ['tpp'] }), lfi, baselines)).toBe(false);
    expect(isVisible(entry({ audience: ['tpp', 'lfi'] }), lfi, baselines)).toBe(true);
    expect(isVisible(entry({}), { ...DEFAULT_STATE, family: 'pay' }, baselines)).toBe(false);
  });

  it('hides "no change" only for the side Nebras clears, never an inferred audience', () => {
    const both = entry({ audience: ['tpp', 'lfi'], noChangeFor: ['tpp'] });
    expect(isNoChange(both, 'tpp')).toBe(true);
    expect(isNoChange(both, 'lfi')).toBe(false);
    expect(isNoChange(both, 'all')).toBe(false);
    expect(isNoChange(entry({ audienceSource: 'specs', noChangeFor: ['tpp'] }), 'tpp')).toBe(false);
    const hide = { ...DEFAULT_STATE, role: 'tpp' as const, hideNoChange: true };
    expect(isVisible(both, hide, baselines)).toBe(false);
  });

  it('round-trips the URL and drops unknown values', () => {
    const s = parseState('?role=lfi&from=v2.1-errata2&hub=2026.13.1&family=pay&hide=nochange', doc);
    expect(s).toEqual({
      role: 'lfi',
      from: 2,
      hub: '2026.13.1',
      family: 'pay',
      hideNoChange: true,
    });
    expect(stateToQuery(s, doc.baselines)).toBe(
      '?role=lfi&from=v2.1-errata2&hub=2026.13.1&family=pay&hide=nochange'
    );
    expect(parseState('?role=x&from=y&hub=z&family=q&hide=1', doc)).toEqual(DEFAULT_STATE);
    expect(stateToQuery(DEFAULT_STATE, doc.baselines)).toBe('');
    expect(parseState('?family=acct', doc).family).toBe('acct');
    expect(stateToQuery({ ...DEFAULT_STATE, family: 'acct' }, doc.baselines)).toBe('?family=acct');
  });
});
