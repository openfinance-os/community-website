#!/usr/bin/env tsx
/**
 * Builds data/watch/standards-changes.json for /observatory/watch/changes/
 * from Nebras's own registers in Nebras-Open-Finance/community-standards
 * (src/data): API Hub release notes, v2.1 errata and the v2.1 → v2.2
 * changelog. Titles, summaries and impact text are copied verbatim.
 *
 *   npx tsx scripts/build-standards-changes.ts               # clone, build, write
 *   npx tsx scripts/build-standards-changes.ts --src DIR     # use a checkout
 *   npx tsx scripts/build-standards-changes.ts --check       # exit 1 if the file would change
 *   npx tsx scripts/build-standards-changes.ts --out FILE    # write elsewhere
 *
 * The registers are TypeScript modules, so building them runs upstream code.
 * The scheduled sync runs this step in a job with a read-only token and
 * validates the result with --validate FILE (no upstream code) before it
 * commits anything.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  familiesFor,
  noChangeFor,
  rolesFromSpecs,
  rolesOf,
  sandboxOnly,
} from '../src/lib/standards-families';
import {
  validateStandardsChanges,
  type StandardsChanges,
  type Entry,
} from '../src/lib/standards-changes';

const REPO = 'https://github.com/Nebras-Open-Finance/community-standards';
const SITE = 'https://nebras-open-finance.com';
const OUT = resolve('data/watch/standards-changes.json');

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

function git(cwd: string, ...a: string[]) {
  return execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();
}

/** Sparse, shallow clone of just src/data. */
function checkout(): string {
  const dir = mkdtempSync(join(tmpdir(), 'community-standards-'));
  execFileSync('git', [
    'clone',
    '--quiet',
    '--depth=1',
    '--filter=blob:none',
    '--sparse',
    REPO,
    dir,
  ]);
  git(dir, 'sparse-checkout', 'set', '--no-cone', '/src/data/', '/public/api/');
  return dir;
}

/** Bundle one register (it imports siblings through the `@/` alias) and import it. */
async function load(src: string, name: string) {
  const { build } = await import('esbuild');
  const outdir = mkdtempSync(join(tmpdir(), 'standards-registers-'));
  const outfile = join(outdir, `${name}.mjs`);
  await build({
    entryPoints: [join(src, 'src/data', `${name}.ts`)],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    alias: { '@': join(src, 'src') },
    logLevel: 'error',
  });
  return import(pathToFileURL(outfile).href);
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
const labels = (eps: unknown) =>
  Array.isArray(eps)
    ? eps
        .map((e) => (typeof e === 'string' ? e : String((e as { label?: string }).label ?? '')))
        .filter(Boolean)
    : [];

async function main() {
  if (args.includes('--validate')) {
    const file = resolve(opt('--validate') ?? OUT);
    const problems = validateStandardsChanges(JSON.parse(readFileSync(file, 'utf8')));
    if (problems.length) {
      console.error(problems.join('\n'));
      process.exit(1);
    }
    console.log(`${file}: valid`);
    return;
  }

  const src = resolve(opt('--src') ?? checkout());
  const sha = git(src, 'rev-parse', 'HEAD');
  const committed = git(src, 'log', '-1', '--format=%cs');
  const [hub, errata, v22] = await Promise.all([
    load(src, 'api-hub-releases-registry'),
    load(src, 'erratas-registry'),
    load(src, 'version-changes-registry'),
  ]);

  const entries: Entry[] = [];
  for (const r of hub.API_HUB_RELEASES) {
    const audience = rolesOf(r.audience);
    entries.push({
      id: hub.anchorFor(r),
      kind: 'hub',
      version: r.release,
      date: r.effectiveDate ?? null,
      title: r.title,
      text: r.impact,
      textLabel: 'Impact',
      audience,
      audienceSource: 'nebras',
      families: familiesFor([], r.areas ?? []),
      specs: [],
      endpoints: labels(r.endpoints),
      noChangeFor: noChangeFor(r.impact, audience),
      sandboxOnly: sandboxOnly(r.impact),
      url: `${SITE}/tech/release-notes-and-erratas/release-notes/api-hub/${hub.yearOf(r.release)}#${hub.anchorFor(r)}`,
    });
  }
  for (const s of errata.ERRATA_SECTIONS) {
    const specs: string[] = s.specs ?? (s.spec ? [s.spec] : []);
    entries.push({
      id: errata.anchorFor(s),
      kind: 'errata',
      version: s.errataId,
      date: s.effectiveDate ?? null,
      title: s.title,
      text: s.summary,
      textLabel: 'Summary',
      audience: rolesFromSpecs(specs),
      audienceSource: 'specs',
      families: familiesFor(specs),
      specs,
      endpoints: labels(s.endpoints),
      noChangeFor: [],
      sandboxOnly: false,
      url: SITE + errata.errataPageUrl(s),
    });
  }
  for (const c of v22.VERSION_CHANGES) {
    const audience = rolesOf(c.audience);
    entries.push({
      // Nebras renumbers changes in each release candidate, so the id is the title.
      id: `${c.changeId}-${slug(c.title)}`,
      kind: 'v22',
      version: c.introducedIn,
      date: null,
      title: c.title,
      text: c.summary,
      textLabel: 'Summary',
      audience,
      audienceSource: 'nebras',
      families: familiesFor(c.specs ?? [], c.areas ?? []),
      specs: c.specs ?? [],
      endpoints: labels(c.endpoints),
      noChangeFor: [],
      sandboxOnly: false,
      category: c.category,
      url: SITE + v22.changelogPageUrl(c),
    });
  }

  const hubOrder = (v: string) =>
    v
      .split('.')
      .map((n) => n.padStart(4, '0'))
      .join('.');
  const errataIds: string[] = [
    ...new Set<string>(errata.ERRATA_SECTIONS.map((s: { errataId: string }) => s.errataId)),
  ].sort();
  const candidates: string[] = [
    ...new Set<string>(v22.VERSION_CHANGES.map((c: { introducedIn: string }) => c.introducedIn)),
  ].sort((a, b) => v22.candidateRank(a) - v22.candidateRank(b));
  const doc: StandardsChanges = {
    source: { repo: REPO, sha, committed },
    baselines: ['v2.1-final', ...errataIds, ...candidates],
    hubReleases: [
      ...new Map(entries.filter((e) => e.kind === 'hub').map((e) => [e.version, e.date])).entries(),
    ]
      .sort((a, b) => hubOrder(b[0]).localeCompare(hubOrder(a[0])))
      .map(([release, date]) => ({ release, date })),
    entries: entries.sort(
      (a, b) =>
        ['hub', 'errata', 'v22'].indexOf(a.kind) - ['hub', 'errata', 'v22'].indexOf(b.kind) ||
        (a.kind === 'hub'
          ? hubOrder(b.version).localeCompare(hubOrder(a.version))
          : b.version.localeCompare(a.version)) ||
        a.id.localeCompare(b.id)
    ),
  };

  const problems = validateStandardsChanges(doc);
  if (problems.length)
    throw new Error(`register output failed validation:\n${problems.join('\n')}`);

  const out = resolve(opt('--out') ?? OUT);
  const text = JSON.stringify(doc, null, 2) + '\n';
  if (args.includes('--check')) {
    const old = existsSync(out) ? readFileSync(out, 'utf8') : '';
    // Compare content only: the register commit can move without any entry changing.
    const strip = (s: string) => (s ? JSON.stringify({ ...JSON.parse(s), source: null }) : '');
    if (strip(old) !== strip(text)) {
      console.log(`standards changes differ from ${out} (community-standards ${sha.slice(0, 7)})`);
      process.exit(1);
    }
    console.log(`standards changes unchanged (${doc.entries.length} entries)`);
    return;
  }
  writeFileSync(out, text);
  console.log(
    `wrote ${doc.entries.length} entries from community-standards ${sha.slice(0, 7)} to ${out}`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
