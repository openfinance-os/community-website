import { describe, expect, it } from 'vitest';
import {
  TODAY,
  TRACKS,
  WINDOW,
  byWeek,
  calendarChanges,
  changes,
  directoryChanges,
  nextChange,
  past,
  standardsMarks,
  upcoming,
} from '../market-changes';
import { changes as countryChanges } from '../countries/changes';
import { countries, KIND_OF, KINDS } from '../countries/countries';
import { steps } from '../countries/history';
import { marketTerms, TERM_ROWS } from '../countries/terms';
import { compareOpen, edition, SHOW_DRAFTS, translateOpen, visibleMarkets } from '../editions';
import { australia, brazil, displayName, publishing, uae } from '../market-directories';
import { markets, nextEditions, uaeMarket } from '../markets';

describe('country editions', () => {
  it('has one open edition, the UAE, with Brazil then Australia next', () => {
    expect(markets.filter((m) => m.open)).toEqual([uaeMarket]);
    expect(uaeMarket.code).toBe('AE');
    expect(nextEditions.map((m) => m.name)).toEqual(['Brazil', 'Australia']);
  });

  it('gives every country a dated count that matches its directory', () => {
    const totals: Record<string, { entries: unknown[]; observed: string }> = {
      AE: uae,
      AU: australia,
      BR: brazil,
    };
    for (const market of markets) {
      expect(market.count.value).toBe(totals[market.code].entries.length);
      expect(totals[market.code].observed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(publishing(uae.entries, 'Account data')).toBeGreaterThan(0);
  });
});

describe('dated changes', () => {
  it('uses real dates, known rows and a page on this site for every change', () => {
    for (const change of changes) {
      expect(TRACKS).toContain(change.track);
      expect(change.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(change.href).toMatch(/^\//);
      expect(change.text.length).toBeGreaterThan(10);
    }
  });

  it('splits changes at the build date', () => {
    expect(upcoming.length + past.length).toBe(changes.length);
    expect(upcoming.every((c) => c.date >= TODAY)).toBe(true);
    expect(nextChange.track).toBe('Deadlines');
  });

  it('keeps today inside a nine-month calendar', () => {
    expect(WINDOW.months).toHaveLength(9);
    expect(WINDOW.start < TODAY && TODAY < WINDOW.end).toBe(true);
    expect(calendarChanges.every((c) => c.date >= WINDOW.start)).toBe(true);
  });

  it('groups dates less than a week apart', () => {
    const dates = ['2026-10-15', '2026-10-01', '2026-10-07', '2026-10-08'].map((date) => ({
      date,
    }));
    expect(byWeek(dates).map((g) => g.map((d) => d.date))).toEqual([
      ['2026-10-01', '2026-10-07'],
      ['2026-10-08'],
      ['2026-10-15'],
    ]);
  });

  it('describes directory events as first seen, and leaves other events out', () => {
    const event = { participantId: 'x', name: 'Bank A' };
    const marks = directoryChanges([
      { ...event, type: 'joined', date: '2026-07-30' },
      { ...event, name: 'Bank B', type: 'joined', date: '2026-08-02' },
      { ...event, type: 'went_live', date: '2026-09-01' },
      { ...event, type: 'api_family_added', date: '2026-09-01', detail: 'accounts · atm' },
      { ...event, type: 'resource_changed', date: '2026-09-20' },
    ]);
    expect(marks).toHaveLength(2);
    expect(marks[0]).toMatchObject({
      short: '2 new',
      about: '30 Jul to 2 Aug 2026',
      text: 'Bank A and Bank B first seen in the production directory.',
    });
    expect(marks[1]).toMatchObject({
      short: 'Bank A',
      text: 'New API listed for Bank A (Accounts, ATM). Authorization server first listed for Bank A.',
    });
    expect(marks[1]).not.toHaveProperty('about');
  });

  it('counts the changes behind each release and skips undated ones', () => {
    const entry = { kind: 'hub', version: '1.0', date: '2026-07-06' };
    const marks = standardsMarks({
      entries: [entry, entry, { ...entry, kind: 'errata' }, { ...entry, kind: 'v22', date: null }],
    } as unknown as Parameters<typeof standardsMarks>[0]);
    expect(marks.map((m) => [m.track, m.short])).toEqual([
      ['API Hub', 'Release 1.0'],
      ['Standards', '1 correction'],
    ]);
  });
});

describe('the name shown for an institution', () => {
  it('is the brand that matches the registered name, not a side product', () => {
    const show = (name: string, brands?: string[]) => displayName({ name, brands, publishes: [] });
    expect(show('ITAU UNIBANCO S.A.', ['Íon', 'Iti', 'Itaú'])).toBe('Itaú');
    expect(show('BANCO DO BRASIL S.A.', ['Ourocard', 'Banco do Brasil'])).toBe('Banco do Brasil');
    expect(show('BANCO BTG PACTUAL S.A.', ['EQI', 'KINVO'])).toBe('BANCO BTG PACTUAL S.A.');
    expect(show('NU PAGAMENTOS', ['Nubank'])).toBe('Nubank');
    expect(show('Shell Energy')).toBe('Shell Energy');
  });
});

describe('what a build contains', () => {
  it('leaves draft editions and the pages across countries out of a normal build', () => {
    expect(SHOW_DRAFTS).toBe(false);
    expect(visibleMarkets).toEqual([uaeMarket]);
    expect(compareOpen).toBe(false);
    expect(translateOpen).toBe(false);
  });

  it('can draw every edition, open or not', () => {
    for (const market of markets) {
      const e = edition(market);
      expect(e.dates.length).toBeGreaterThan(2);
      expect(e.dates.length).toBeLessThanOrEqual(5);
      expect(e.dates.map((d) => d.date)).toEqual(e.dates.map((d) => d.date).sort());
      expect(e.list).toHaveLength(market.count.value);
      expect(e.shape.d).toMatch(/^M/);
      expect(e.ready).toHaveLength(3);
      expect(e.ready.every((r) => r.done)).toBe(market.open);
    }
  });
});

describe('the countries on the time line', () => {
  const codes = countries.map((c) => c.code);

  it('gives each country a route and a start or a rule, in date order', () => {
    for (const code of codes) {
      expect(KINDS[KIND_OF[code]]).toBeDefined();
      expect(steps.some((s) => s.code === code && s.state)).toBe(true);
    }
    expect(steps.map((s) => s.date)).toEqual(steps.map((s) => s.date).sort());
  });

  it('links every date to a source and never to a country that is not listed', () => {
    for (const item of [...steps, ...countryChanges]) {
      expect(codes).toContain(item.code);
      expect(item.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(item.href).toMatch(/^(https:\/\/|\/)/);
    }
  });

  it('has all five terms for each market it can explain', () => {
    for (const { code, terms } of marketTerms) {
      expect(codes).toContain(code);
      for (const { key } of TERM_ROWS) expect(terms[key]).toBeTruthy();
    }
  });
});
