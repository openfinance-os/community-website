import { describe, expect, it } from 'vitest';
import payload from '../../../data/watch/payload.json';
import { buildFlowModel } from '../tpp-lfi-flows';

describe('mock TPP-to-LFI flow model', () => {
  const model = buildFlowModel();
  const source = (
    payload as unknown as { whatsLive: { tpps: [string, string, string | null, number, number][] } }
  ).whatsLive.tpps;

  it("keeps every TPP total and LFI count from the What's Live source", () => {
    expect(model.tpps).toHaveLength(source.length);
    for (const [name, , , calls, lfis] of source) {
      const node = model.tpps.find((t) => t.fullName === name)!;
      const own = model.links.filter((l) => l.tpp === node.id);
      expect(own.reduce((a, l) => a + l.calls, 0)).toBe(calls);
      expect(own).toHaveLength(lfis);
      expect(own.every((l) => l.calls >= 1)).toBe(true);
    }
  });

  it('is deterministic', () => {
    expect(buildFlowModel()).toEqual(model);
  });

  it('never has a TPP call the same institution as an LFI, and LFI totals add up', () => {
    expect(model.links.some((l) => l.tpp === 'wio-bank' && l.lfi === 'wio')).toBe(false);
    const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
    expect(sum(model.lfis.map((l) => l.calls))).toBe(sum(model.tpps.map((t) => t.calls)));
  });
});
