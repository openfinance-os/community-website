import { describe, expect, it } from 'vitest';
import data from '../../../data/watch/standards-changes.json';
import type { StandardsChanges } from '../standards-changes';
import { FEEDS, feedItems } from '../standards-changes-feed';

const doc = data as StandardsChanges;
const page = 'https://openfinance-os.org/observatory/watch/changes/';

describe('standards changes feeds', () => {
  it('has one feed per role with distinct slugs', () => {
    expect(FEEDS.map((f) => f.role).sort()).toEqual(['all', 'lfi', 'tpp']);
    expect(new Set(FEEDS.map((f) => f.slug)).size).toBe(FEEDS.length);
  });

  it('carries every entry in the everyone feed, each with a unique guid', () => {
    const items = feedItems(doc, 'all', page);
    expect(items).toHaveLength(doc.entries.length);
    expect(new Set(items.map((i) => i.customData)).size).toBe(items.length);
  });

  it('role feeds keep only entries that name the role', () => {
    for (const role of ['lfi', 'tpp'] as const) {
      const want = doc.entries.filter((e) => e.audience.includes(role)).length;
      expect(feedItems(doc, role, page)).toHaveLength(want);
    }
  });

  it('lists dated entries newest first, links to Nebras and escapes content', () => {
    const items = feedItems(doc, 'all', page);
    const dates = items.filter((i) => i.pubDate).map((i) => i.pubDate!.getTime());
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
    for (const i of items) {
      expect(i.link.startsWith('https://nebras-open-finance.com/')).toBe(true);
      expect(i.content).toContain(page + '#');
      expect(i.content).not.toMatch(/<script/i);
    }
  });

  it('marks no-change only for the side Nebras names', () => {
    const e = doc.entries.find((x) => x.noChangeFor.length && x.audienceSource === 'nebras');
    expect(e).toBeDefined();
    const role = e!.noChangeFor[0];
    const item = feedItems(doc, role, page).find((i) => i.customData.includes(`:${e!.id}<`));
    expect(item?.content).toContain('no change required');
  });
});
