import { describe, expect, it } from 'vitest';
import { searchItems, type SearchItem } from '../search-match';

const page = (title: string, extra: Partial<SearchItem> = {}): SearchItem => ({
  type: 'page',
  title,
  url: `/${title}`,
  ...extra,
});
const titles = (items: SearchItem[], q: string) => searchItems(items, q).map((i) => i.title);

describe('search matching', () => {
  it('needs every word, and falls back to some of them only when nothing has all', () => {
    const items = [page('Pay by bank in the UK'), page('Pay by bank in the UAE'), page('Fees')];
    expect(titles(items, 'uk bank')).toEqual(['Pay by bank in the UK']);
    expect(titles(items, 'fees zebra')).toEqual(['Fees']);
    expect(titles(items, 'zebra')).toEqual([]);
  });

  it('finds the singular when you type the plural', () => {
    expect(titles([page('Payment log fee')], 'payments')).toEqual(['Payment log fee']);
  });

  it('does not find short words inside longer ones', () => {
    expect(titles([page('Duke Capital'), page('UK FCA')], 'uk')).toEqual(['UK FCA']);
  });

  it('finds an acronym and a one-letter typo', () => {
    const items = [page('Abu Dhabi Commercial Bank'), page('Mashreq')];
    expect(titles(items, 'adcb')).toEqual(['Abu Dhabi Commercial Bank']);
    expect(titles(items, 'mashrek')).toEqual(['Mashreq']);
    expect(titles(items, 'mashrq')).toEqual(['Mashreq']);
  });

  it('finds versions the way people write them', () => {
    const change = page('Address change', { type: 'standard', searchTerms: ['v2.1-errata3'] });
    for (const q of ['errata', 'errata 3', 'errata3', 'v2.1', '2.1 errata']) {
      expect(titles([change], q), q).toEqual(['Address change']);
    }
  });

  it('leaves room for other results when many changes match', () => {
    const many = Array.from({ length: 30 }, (_, i) =>
      page(`Errata ${i}`, { type: 'standard' as const })
    );
    const found = searchItems([...many, page('About errata')], 'errata');
    expect(found.filter((i) => i.type === 'standard')).toHaveLength(6);
    expect(found.map((i) => i.title)).toContain('About errata');
  });

  it('keeps the given order for equal results, so newer news comes first', () => {
    expect(titles([page('PSD3 news'), page('PSD3 view')], 'psd3')).toEqual([
      'PSD3 news',
      'PSD3 view',
    ]);
  });
});
