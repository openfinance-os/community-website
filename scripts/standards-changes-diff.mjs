#!/usr/bin/env node
/**
 * What changed between two copies of data/watch/standards-changes.json, by entry id.
 *
 *   node scripts/standards-changes-diff.mjs OLD NEW > changes.json
 *
 * The daily sync hands the result to the page check (standards-changes-sync.yml).
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function diffEntries(before, after) {
  const old = new Map(before.entries.map((e) => [e.id, e]));
  const now = new Set(after.entries.map((e) => e.id));
  const added = after.entries.filter((e) => !old.has(e.id));
  const changed = after.entries
    .filter((e) => old.has(e.id) && JSON.stringify(old.get(e.id)) !== JSON.stringify(e))
    .map((e) => ({ before: old.get(e.id), after: e }));
  const removed = before.entries.filter((e) => !now.has(e.id));
  return { added, changed, removed, total: added.length + changed.length + removed.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [before, after] = process.argv.slice(2, 4).map((f) => JSON.parse(readFileSync(f, 'utf8')));
  process.stdout.write(`${JSON.stringify(diffEntries(before, after), null, 2)}\n`);
}
