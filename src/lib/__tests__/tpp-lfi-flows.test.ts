import { describe, expect, it } from 'vitest';
import payload from '../../../data/watch/payload.json';
import entities from '../../../data/watch/entities.json';
import { SEGMENT_KEYS, buildFlowModel, segmentOf, titleCase } from '../tpp-lfi-flows';

type Tpp = [string, string, string | null, number, number];
const source = (payload as unknown as { whatsLive: { tpps: Tpp[] } }).whatsLive.tpps;

describe('TPP-to-LFI flow model', () => {
  const model = buildFlowModel();

  it("matches every What's Live TPP total and LFI count in the saved snapshot", () => {
    expect(model.tpps).toHaveLength(source.length);
    for (const [name, , , calls, lfis] of source) {
      const node = model.tpps.find((t) => t.fullName === name)!;
      const own = model.links.filter((l) => l.tpp === node.id);
      expect(own).toHaveLength(lfis);
      expect(node.unkeyed).toBeGreaterThanOrEqual(0);
      expect(own.reduce((a, l) => a + l.calls, 0) + node.unkeyed!).toBe(calls);
    }
  });

  it('keeps family splits consistent with each pair total', () => {
    for (const l of model.links) {
      expect(Object.values(l.families).reduce((a, b) => a + b, 0)).toBe(l.calls);
    }
  });

  it('names every LFI log key through the entity register', () => {
    // An unmapped key still renders under its raw key, so only require a label.
    expect(model.lfis.every((l) => l.label.length > 0)).toBe(true);
    const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
    expect(sum(model.lfis.map((l) => l.calls))).toBe(sum(model.links.map((l) => l.calls)));
  });

  it('reports keyless calls instead of spreading them, and drops pairs for unlisted TPPs', () => {
    const m = buildFlowModel(
      {
        whatsLive: {
          asOf: '2026-12-08',
          tppWindow: '2026-11-07 to 2026-12-06',
          source: 'x',
          tpps: [['NEW TPP LLC', 'testing', null, 10, 1]],
          pairs: [
            ['NEW TPP LLC', 'uae-mashrt', 7, { payment: 7 }],
            ['GONE TPP', 'uae-mashrt', 3, { payment: 3 }],
          ],
        },
      },
      { 'uae-mashrt': { name: 'Mashreq', short: 'Mashreq', kind: 'bank', confirmed: true } }
    );
    expect(m.tpps[0]).toMatchObject({ label: 'New Tpp', unkeyed: 3 });
    expect(m.links).toHaveLength(1);
    expect(m.lfis[0]).toMatchObject({ label: 'Mashreq', calls: 7 });
  });

  it('shows an unmapped LFI key as itself and rejects colliding TPP ids', () => {
    const base = { asOf: 'a', tppWindow: 'a to b', source: 'x' };
    const m = buildFlowModel(
      {
        whatsLive: {
          ...base,
          tpps: [['T', 'testing', null, 2, 1]],
          pairs: [['T', 'uae-new', 2, { payment: 2 }]],
        },
      },
      {}
    );
    expect(m.lfis[0]).toMatchObject({ label: 'uae-new', kind: 'unknown', confirmed: false });
    expect(() =>
      buildFlowModel(
        {
          whatsLive: {
            ...base,
            tpps: [
              ['ACME LTD', 'testing', null, 1, 0],
              ['Acme Ltd', 'testing', null, 1, 0],
            ],
          },
        },
        {}
      )
    ).toThrow(/share the id/);
  });

  it('drops legal suffixes from unmapped TPP names', () => {
    expect(titleCase('ACME PAYMENTS P.J.S.C')).toBe('Acme Payments');
  });

  it('tags a segment only where the log shows the split', () => {
    expect(segmentOf('uae-wioretail')).toBe('retail');
    expect(segmentOf('uae-hsbcrt')).toBe('retail');
    expect(segmentOf('uae-wiosme')).toBe('business');
    expect(segmentOf('uae-hsbcws')).toBe('business');
    // A bank's only key carries every customer, whatever its suffix.
    expect(segmentOf('uae-adibrt')).toBe('unsplit');
    expect(segmentOf('uae-mashrt')).toBe('unsplit');
    expect(segmentOf('uae-enbdx')).toBe('unsplit');
    expect(segmentOf('uae-aaic')).toBe('unsplit');
    expect(segmentOf('uae-newbankrt')).toBe('unsplit');
  });

  it('pairs every retail-tagged bank key with a business key of the same bank', () => {
    const logKeys = (entities as unknown as { logKeys: Record<string, { kind: string }> }).logKeys;
    for (const [key, seg] of Object.entries(SEGMENT_KEYS)) {
      expect(logKeys[key]?.kind, key).toBe('bank');
      if (seg === 'retail' && !key.endsWith('retail')) {
        const stem = key.replace(/rt$/, '');
        expect(
          Object.entries(SEGMENT_KEYS).some(([k, s]) => s === 'business' && k.startsWith(stem)),
          key
        ).toBe(true);
      }
    }
  });

  it('splits every call into exactly one segment', () => {
    const m = buildFlowModel();
    const all = m.links.reduce((a, l) => a + l.calls, 0);
    const { retail, business, unsplit } = m.segments;
    expect(retail + business + unsplit).toBe(all);
    const byHand = { retail: 0, business: 0, unsplit: 0 };
    for (const l of m.links) byHand[SEGMENT_KEYS[l.lfi] ?? 'unsplit'] += l.calls;
    expect(m.segments).toEqual(byHand);
  });
});
