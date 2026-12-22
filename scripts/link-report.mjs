/**
 * Turns lychee's JSON report into the weekly link report, and exits 1 only when
 * an external page is confirmed gone (404 or 410). Timeouts, refused
 * connections and server errors are listed for information: official sites
 * often block automated requests while working in a browser.
 *
 * Usage: node scripts/link-report.mjs <external.json> <internal.md> <report.md>
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const GONE = new Set([404, 410]);

/** One entry per URL, with the pages that link to it. */
export function classifyLinks(report) {
  const links = new Map();
  for (const map of [report.error_map, report.timeout_map]) {
    for (const [page, failures] of Object.entries(map ?? {})) {
      for (const { url, status } of failures) {
        // The internal check covers the site's own files.
        if (!/^https?:/.test(url)) continue;
        const link = links.get(url) ?? {
          url,
          code: status?.code ?? null,
          text: status?.text ?? 'unknown error',
          pages: [],
        };
        link.pages.push(page.replace(/^.*?dist\//, ''));
        links.set(url, link);
      }
    }
  }
  const all = [...links.values()].sort((a, b) => a.url.localeCompare(b.url));
  return {
    gone: all.filter((link) => GONE.has(link.code)),
    unconfirmed: all.filter((link) => !GONE.has(link.code)),
  };
}

export function formatReport({ gone, unconfirmed }, internal) {
  const pages = (link) =>
    link.pages.slice(0, 3).join(', ') +
    (link.pages.length > 3 ? ` and ${link.pages.length - 3} more` : '');
  const list = (links) =>
    links.length
      ? links.map((link) => `- ${link.url} (${link.text}), linked from ${pages(link)}`).join('\n')
      : 'None.';
  return `## Pages that are gone

${list(gone)}

## Links within the site

${internal.trim() || 'No report.'}

## Could not be confirmed

These timed out or refused the automated check. They do not fail it.

${list(unconfirmed)}
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [externalPath, internalPath, reportPath] = process.argv.slice(2);
  const internal = existsSync(internalPath) ? readFileSync(internalPath, 'utf8') : '';
  const result = classifyLinks(JSON.parse(readFileSync(externalPath, 'utf8')));
  writeFileSync(reportPath, formatReport(result, internal));
  console.log(`${result.gone.length} gone, ${result.unconfirmed.length} could not be confirmed`);
  if (result.gone.length > 0) {
    for (const link of result.gone) console.error(`Gone: ${link.url}`);
    process.exitCode = 1;
  }
}
