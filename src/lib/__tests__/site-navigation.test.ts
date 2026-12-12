import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { activeNavHref, siteNavigation } from '../site-navigation';
import { observatoryMenu } from '../observatory-navigation';

const pagesDir = join(process.cwd(), 'src/pages');
const pageExists = (href: string) => {
  const path = href.replace(/^\/|\/$/g, '');
  return ['.astro', '/index.astro'].some((suffix) => existsSync(join(pagesDir, path + suffix)));
};

describe('site navigation', () => {
  it('keeps the header to six primary links', () => {
    expect(siteNavigation.map((item) => item.label)).toEqual([
      'Observatory',
      'Learn',
      'Data Sandbox',
      'Back Office',
      'News',
      'Community',
    ]);
  });

  it('links only to pages that exist', () => {
    const hrefs = siteNavigation.flatMap((item) => [
      item.href,
      ...(item.menu ?? []).flatMap((group) => group.links.map((link) => link.href)),
    ]);
    for (const href of hrefs.filter((h) => h.startsWith('/'))) {
      expect(pageExists(href), href).toBe(true);
    }
  });

  it('marks the section a page belongs to', () => {
    expect(activeNavHref('/observatory/watch/flows')).toBe('/observatory');
    expect(activeNavHref('/learn/tpp-guide')).toBe('/learn');
    expect(activeNavHref('/global/uk')).toBe('/learn');
    expect(activeNavHref('/news/some-article')).toBe('/updates');
    expect(activeNavHref('/updates')).toBe('/updates');
    expect(activeNavHref('/commons/contribute')).toBe('/community');
    expect(activeNavHref('/about')).toBe('/community');
    expect(activeNavHref('/data-sandbox')).toBe('/data-sandbox');
    expect(activeNavHref('/back-office')).toBe('/back-office');
    // The newsletter is the Subscribe button, not a primary link.
    expect(activeNavHref('/newsletter')).toBeUndefined();
    expect(activeNavHref('/')).toBeUndefined();
  });

  it('gives every Observatory page a unique key and keeps directory wording', () => {
    const links = observatoryMenu.flatMap((group) => group.links);
    expect(new Set(links.map((link) => link.key)).size).toBe(links.length);
    expect(observatoryMenu.map((group) => group.heading)).toEqual([
      'Activity',
      'Directory',
      'Open data',
    ]);
    // Directory pages show registrations, never traffic: the menu label says so.
    for (const key of ['production', 'sandbox']) {
      expect(links.find((link) => link.key === key)?.label).toMatch(/directory$/);
    }
  });
});
