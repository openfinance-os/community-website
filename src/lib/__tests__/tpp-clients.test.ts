import { describe, expect, it } from 'vitest';
import { buildFlowModel } from '../tpp-lfi-flows';
import { existsSync } from 'node:fs';
import { PLATFORM_CLIENTS, clientLogos } from '../tpp-clients';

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

  it('ships each logo file once per client', () => {
    for (const b of Object.values(PLATFORM_CLIENTS)) {
      const logos = clientLogos(b);
      expect(new Set(logos.map((l) => l.name)).size).toBe(logos.length);
      for (const l of logos) expect(existsSync(`public${l.logo}`), l.logo).toBe(true);
    }
  });
});
