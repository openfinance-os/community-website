import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Changes when the analytics script or `public/_headers` does.
 *
 * Cloudflare keeps a page's old headers for as long as its HTML is unchanged, and keeps the script
 * for a day. With this in the script's address, either change gives every page new HTML, so a new
 * security policy and the script it allows reach visitors together.
 */
export const analyticsVersion = ['analytics/posthog.js', '_headers']
  .reduce(
    (hash, file) => hash.update(readFileSync(join(process.cwd(), 'public', file))),
    createHash('sha256')
  )
  .digest('hex')
  .slice(0, 10);
