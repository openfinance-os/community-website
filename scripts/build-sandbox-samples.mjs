#!/usr/bin/env node
/**
 * Extracts the small synthetic sample the /data-sandbox page shows.
 *
 * Source, either:
 *   - a built checkout of openfinance-os/data-sandbox
 *     (`npm ci && npm run build:spec && npm run build:fixtures` there first):
 *       node scripts/build-sandbox-samples.mjs ../data-sandbox
 *   - the live sandbox's static fixtures, so the page shows what the live
 *     sandbox serves (the scheduled sync uses this):
 *       node scripts/build-sandbox-samples.mjs --live
 *     Add --check to exit 1 instead of writing when the file would change.
 *
 * Every envelope keeps the generator's `_watermark` exactly as emitted.
 * Lists are shortened and identity blocks are left out; each such cut is
 * recorded in `excerpt` so the page can say what was removed.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join as joinPath, resolve } from 'node:path';
import prettier from 'prettier';

const args = process.argv.slice(2);
const LIVE = args.includes('--live');
const CHECK = args.includes('--check');
const LIVE_ORIGIN = 'https://data-sandbox.openfinance-os.org/fixtures/v1';
const sandboxRoot = resolve(args.find((a) => !a.startsWith('--')) ?? '../data-sandbox');
const pkg = LIVE ? LIVE_ORIGIN : joinPath(sandboxRoot, 'packages/sandbox-fixtures');
const LFI = 'median';
const TRANSACTION_LIMIT = 6;

/** Read one fixture file, from disk or from the live site. */
async function read(path) {
  if (!LIVE) return JSON.parse(readFileSync(path, 'utf8'));
  const response = await fetch(path, { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(`${response.status} fetching ${path}`);
  return response.json();
}
const join = (...parts) => (LIVE ? parts.join('/') : joinPath(...parts));

/** Keep the wire envelope and the watermark; drop the bulky provenance block. */
function wire(envelope) {
  const { Data, Links, Meta, _watermark } = envelope;
  if (typeof _watermark !== 'string' || !_watermark.startsWith('SYNTHETIC')) {
    throw new Error('Fixture is missing its SYNTHETIC watermark');
  }
  return { Data, ...(Links ? { Links } : {}), ...(Meta ? { Meta } : {}), _watermark };
}

const PERSONAS = [
  { id: 'salaried_expat_mid', banking: true, insurance: null },
  { id: 'sme_cash_heavy', banking: true, insurance: null },
  { id: 'motor_comprehensive_mid', banking: false, insurance: 'motor' },
];

const personas = [];
for (const { id, banking, insurance } of PERSONAS) {
  const manifest = await read(join(pkg, 'personas', `${id}.json`));
  const seed = manifest.default_seed;
  const dir = join(pkg, 'bundles', id, LFI, `seed-${seed}`);
  const file = (name) => read(join(dir, `${name}.json`));

  const views = {};

  if (banking) {
    const accounts = await file('accounts');
    const firstAccount = accounts.Data.Account[0].AccountId;
    const balances = await file(`accounts__${firstAccount}__balances`);
    const transactions = await file(`accounts__${firstAccount}__transactions`);
    const allTransactions = transactions.Data.Transaction;
    const recent = [...allTransactions]
      .sort((x, y) => y.BookingDateTime.localeCompare(x.BookingDateTime))
      .slice(0, TRANSACTION_LIMIT);

    views.accounts = { path: '/accounts', envelope: wire(accounts), excerpt: null };
    views.balances = {
      path: '/accounts/{AccountId}/balances',
      envelope: wire(balances),
      excerpt: null,
    };
    views.transactions = {
      path: '/accounts/{AccountId}/transactions',
      envelope: wire({
        ...transactions,
        Data: { ...transactions.Data, Transaction: recent },
      }),
      excerpt: `Latest ${recent.length} of ${allTransactions.length} transactions in the fixture.`,
    };
  }

  if (insurance) {
    const list = await file(`${insurance}-insurance-policies`);
    const policyId = list.Data.Policies[0].InsurancePolicyId;
    const detail = await file(`${insurance}-insurance-policies__${policyId}`);
    // PolicyHolder and Identity carry identity-shaped synthetic values
    // (names, phone, Emirates ID format). They are not republished here.
    const { PolicyHolder: _holder, Identity: _identity, ...rest } = detail.Data;
    views.policies = {
      path: `/${insurance}-insurance-policies`,
      envelope: wire(list),
      excerpt: null,
    };
    views.policy = {
      path: `/${insurance}-insurance-policies/{InsurancePolicyId}`,
      envelope: wire({ ...detail, Data: rest }),
      excerpt: 'PolicyHolder and Identity blocks are left out of this excerpt.',
    };
  }

  personas.push({
    id,
    name: manifest.name,
    segment: manifest.segment,
    domains: manifest.domains ?? [manifest.domain],
    lfi: LFI,
    seed,
    views,
  });
}

/**
 * The same booked card payment as each completeness profile reports it, plus
 * how many distinct transaction fields that profile populates on the account.
 * Profiles are ecosystem-wide assumptions, never a named institution.
 */
const PROFILES = ['rich', 'median', 'sparse'];

function fieldPaths(value, prefix = '', out = new Set()) {
  if (Array.isArray(value)) {
    for (const item of value) fieldPaths(item, prefix, out);
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (key.startsWith('_')) continue;
      if (child && typeof child === 'object') fieldPaths(child, `${prefix}${key}.`, out);
      else out.add(`${prefix}${key}`);
    }
  }
  return out;
}

const compared = personas[0];
const comparedTransaction = compared.views.transactions.envelope.Data.Transaction.find(
  (transaction) => transaction.TransactionType === 'POS'
);
const profileComparison = {
  persona: compared.id,
  seed: compared.seed,
  transactionId: comparedTransaction.TransactionId,
  profiles: await Promise.all(
    PROFILES.map(async (lfi) => {
      const dir = join(pkg, 'bundles', compared.id, lfi, `seed-${compared.seed}`);
      const accountId = (await read(join(dir, 'accounts.json'))).Data.Account[0].AccountId;
      const all = (await read(join(dir, `accounts__${accountId}__transactions.json`))).Data
        .Transaction;
      const transaction = all.find(
        (item) => item.TransactionId === comparedTransaction.TransactionId
      );
      if (!transaction) throw new Error(`Transaction missing on the ${lfi} profile`);
      return {
        lfi,
        fieldCount: fieldPaths(all).size,
        fields: [...fieldPaths(all)].sort(),
        transaction,
      };
    })
  ),
};

// The live corpus manifest names the sandbox revision it was built from.
const sourceCommit = LIVE
  ? (await read(join(pkg, 'manifest.json'))).revision
  : execFileSync('git', ['-C', sandboxRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const scenario = (
  await read(join(pkg, 'bundles', personas[0].id, LFI, `seed-${personas[0].seed}`, 'accounts.json'))
)._scenario;

const out = {
  source: {
    repository: 'https://github.com/openfinance-os/data-sandbox',
    commit: sourceCommit,
    corpusVersion: scenario.corpusVersion,
    referenceDate: scenario.referenceDate,
    spec: {
      banking: {
        version: scenario.specProvenance.banking.version,
        commit: scenario.specProvenance.banking.commit,
      },
      insurance: {
        version: scenario.specProvenance.insurance.version,
        commit: scenario.specProvenance.insurance.commit,
      },
    },
  },
  personas,
  profileComparison,
};

const target = resolve('data/sandbox/samples.json');
const next = await prettier.format(JSON.stringify(out), { parser: 'json' });
if (CHECK) {
  const current = readFileSync(target, 'utf8');
  if (current !== next) {
    const was = JSON.parse(current).source.commit.slice(0, 7);
    console.error(
      `data/sandbox/samples.json is out of date: built from data-sandbox ${was}, ` +
        `the ${LIVE ? 'live sandbox' : 'source'} is ${sourceCommit.slice(0, 7)} with different data. ` +
        `Run: node scripts/build-sandbox-samples.mjs ${LIVE ? '--live' : sandboxRoot}`
    );
    process.exit(1);
  }
  console.log(`samples.json matches the ${LIVE ? 'live sandbox' : 'source'}`);
} else {
  writeFileSync(target, next);
  console.log(`wrote ${target} (${personas.length} personas)`);
}
