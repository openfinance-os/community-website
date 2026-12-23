import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * nebras-open-finance.com says it is community-driven and not official, and
 * nobody has established who supplies its log. Name the site; never credit the
 * log to Nebras or to the Al Tareq platform.
 */
const files = [
  ...globSync('src/{components,pages,lib,content}/**/*.{astro,ts,md}'),
  'scripts/weekly-digest.ts',
  'tools/watch/watch.template.html',
].filter((file) => !file.includes('__tests__'));

const CREDITED = /Nebras (public )?(API |metrics )?logs?\b|Al Tareq( platform['’]s own)? logs/;

describe('source labels', () => {
  it('never presents the public API log as an official source', () => {
    expect(files.length).toBeGreaterThan(200);
    expect(files.filter((file) => CREDITED.test(readFileSync(file, 'utf8')))).toEqual([]);
  });

  it('never counts names in the log as live institutions', () => {
    const claims = /\d+ live (LFIs|TPPs)|TPPs with successful traffic in the source/;
    expect(files.filter((file) => claims.test(readFileSync(file, 'utf8')))).toEqual([]);
  });
});
