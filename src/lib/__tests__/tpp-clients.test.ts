import { describe, expect, it } from 'vitest';
import { buildFlowModel } from '../tpp-lfi-flows';
import { PLATFORM_CLIENTS } from '../tpp-clients';

describe('platform clients', () => {
  const ids = new Set(buildFlowModel().tpps.map((t) => t.id));

  it('keys each entry by a TPP id the explorer shows', () => {
    for (const id of Object.keys(PLATFORM_CLIENTS)) expect(ids.has(id), id).toBe(true);
  });

  it('cites a dated https source for every named client', () => {
    for (const b of Object.values(PLATFORM_CLIENTS)) {
      expect(b.clients.length).toBeGreaterThan(0);
      for (const c of [...b.clients, ...(b.other ? [b.other] : [])]) {
        expect(c.url).toMatch(/^https:\/\//);
        expect(c.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(c.source.length).toBeGreaterThan(0);
      }
    }
  });
});
