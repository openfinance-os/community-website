import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { activeNavId, siteNavigation } from '../site-navigation';
import { observatoryMenu } from '../observatory-navigation';

const pagesDir = join(process.cwd(), 'src/pages');
const pageExists = (href: string) => {
  const path = href.replace(/^\/|\/$/g, '');
  return ['.astro', '/index.astro'].some((suffix) => existsSync(join(pagesDir, path + suffix)));
};

describe('site navigation', () => {
  it('keeps the header to five primary items, with the tools grouped', () => {
    expect(siteNavigation.map((item) => item.label)).toEqual([
      'Observatory',
      'News',
      'Tools',
      'Learn',
      'Community',
    ]);
    const tools = siteNavigation.find((item) => item.id === 'tools')!;
    expect(tools.href).toBeUndefined();
    expect(tools.menu!.flatMap((group) => group.links.map((link) => link.href))).toEqual([
      '/data-sandbox',
      '/data-sandbox/mcp',
      '/back-office',
    ]);
    // The arcade teaches, so it sits with the guides rather than the tools.
    const learn = siteNavigation.find((item) => item.id === 'learn')!;
    expect(learn.menu![0].links.map((link) => link.label)).toContain('Arcade');
  });

  it('links only to pages that exist', () => {
    const hrefs = siteNavigation.flatMap((item) => [
      ...(item.href ? [item.href] : []),
      ...(item.menu ?? []).flatMap((group) => group.links.map((link) => link.href)),
    ]);
    for (const href of hrefs.filter((h) => h.startsWith('/'))) {
      expect(pageExists(href), href).toBe(true);
    }
  });

  it('marks the section a page belongs to', () => {
    expect(activeNavId('/observatory/watch/flows')).toBe('observatory');
    expect(activeNavId('/learn/tpp-guide')).toBe('learn');
    expect(activeNavId('/global/uk')).toBe('learn');
    expect(activeNavId('/news/some-article')).toBe('news');
    expect(activeNavId('/updates')).toBe('news');
    expect(activeNavId('/commons/contribute')).toBe('community');
    expect(activeNavId('/about')).toBe('community');
    expect(activeNavId('/data-sandbox')).toBe('tools');
    expect(activeNavId('/back-office')).toBe('tools');
    // The newsletter is the Subscribe button, not a primary link.
    expect(activeNavId('/newsletter')).toBeUndefined();
    expect(activeNavId('/')).toBeUndefined();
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
