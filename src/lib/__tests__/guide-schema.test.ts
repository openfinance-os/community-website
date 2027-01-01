import { describe, expect, it } from 'vitest';
import { guideSchema } from '../guide-schema';

const input = {
  title: 'Title',
  description: 'Description',
  updated: '2027-01-01',
  site: new URL('https://openfinance-os.org'),
};

describe('guideSchema', () => {
  it("points at the page's own card when there is one", () => {
    const schema = guideSchema({ ...input, path: '/learn/tpp-guide/' });
    expect(schema.image).toEqual(['https://openfinance-os.org/og/pages/learn--tpp-guide.png']);
    expect(schema.inLanguage).toBe('en');
  });

  it('falls back to the site card and carries the language', () => {
    const schema = guideSchema({ ...input, path: '/ar/learn/tpp-guide/', lang: 'ar' });
    expect(schema.image).toEqual(['https://openfinance-os.org/og-image.png']);
    expect(schema.inLanguage).toBe('ar');
  });
});
