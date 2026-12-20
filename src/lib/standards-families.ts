/**
 * API families for the standards changes page, and the rules that turn
 * Nebras's register fields into them. Families are our grouping, not
 * Nebras's: they come from the OpenAPI spec names Nebras lists on each entry,
 * and, for API Hub releases (which name no specs), from Nebras's area labels.
 */

export const FAMILIES = [
  { key: 'data', label: 'Bank Data Sharing' },
  { key: 'pay', label: 'Payments' },
  { key: 'acct', label: 'Account Opening' },
  { key: 'fx', label: 'FX & Remittance' },
  { key: 'cop', label: 'Confirmation of Payee' },
  { key: 'prod', label: 'Products & Leads' },
  { key: 'ins', label: 'Insurance' },
  { key: 'consent', label: 'Consent & Authorization' },
  { key: 'hook', label: 'Webhooks' },
  { key: 'atm', label: 'ATMs' },
  { key: 'xcut', label: 'Cross-cutting' },
] as const;

export type FamilyKey = (typeof FAMILIES)[number]['key'];

export const FAMILY_LABEL: Record<FamilyKey, string> = Object.fromEntries(
  FAMILIES.map((f) => [f.key, f.label])
) as Record<FamilyKey, string>;

/** OpenAPI spec name (without `uae-` and `-openapi`) → family. */
export const SPEC_FAMILY: Record<string, FamilyKey> = {
  'account-information': 'data',
  'ozone-connect-bank-data-sharing': 'data',
  'bank-initiation': 'pay',
  'ozone-connect-bank-service-initiation': 'pay',
  'account-opening-service-initiation': 'acct',
  'fx-service-initiation': 'fx',
  'confirmation-of-payee': 'cop',
  product: 'prod',
  'ozone-connect-bank-products-data': 'prod',
  atm: 'atm',
  'ozone-connect-bank-open-data': 'atm',
  insurance: 'ins',
  'ozone-connect-insurance': 'ins',
  'api-hub-consent-manager': 'consent',
  'ozone-connect-consent-events-actions': 'consent',
  'ozone-connect-caap-operations': 'consent',
  'ozone-connect-user-operations': 'consent',
  'authorization-endpoints': 'consent',
  'api-hub-authorisation-server': 'consent',
  'webhook-template': 'hook',
  'ozone-connect-health-check': 'xcut',
};

/** Nebras area label → family, used only when an entry names no spec. */
export const AREA_FAMILY: Record<string, FamilyKey> = {
  'Data Sharing': 'data',
  Transactions: 'data',
  Statements: 'data',
  Balances: 'data',
  'Service Initiation': 'pay',
  Payments: 'pay',
  'Account Opening': 'acct',
  'Confirmation of Payee': 'cop',
  'Products & Leads': 'prod',
  Insurance: 'ins',
  Consent: 'consent',
  'Consent Manager': 'consent',
  'Tokens & Authorization': 'consent',
  'Headless Heimdall': 'consent',
  Webhooks: 'hook',
  ATMs: 'atm',
  Conventions: 'xcut',
};

export const specKey = (spec: string) => spec.replace(/^uae-/, '').replace(/-openapi$/, '');

/** Families for an entry, in display order. Unknown specs fall back to areas, then Cross-cutting. */
export function familiesFor(specs: readonly string[] = [], areas: readonly string[] = []) {
  const found = new Set<FamilyKey>();
  for (const s of specs) {
    const f = SPEC_FAMILY[specKey(s)];
    if (f) found.add(f);
  }
  if (!found.size) for (const a of areas) if (AREA_FAMILY[a]) found.add(AREA_FAMILY[a]);
  if (!found.size) found.add('xcut');
  return FAMILIES.map((f) => f.key).filter((k) => found.has(k));
}

export type Role = 'tpp' | 'lfi';

/** Nebras's audience field ("TPP" | "LFI" | "Both") as roles. */
export function rolesOf(audience: string): Role[] {
  if (audience === 'Both') return ['tpp', 'lfi'];
  if (audience === 'TPP') return ['tpp'];
  if (audience === 'LFI') return ['lfi'];
  throw new Error(`unknown audience ${JSON.stringify(audience)}`);
}

/**
 * Errata carry no audience field. We infer one from the specs touched:
 * Ozone Connect and the Consent Manager are implemented by or for LFIs; the
 * Standards APIs are what TPPs call. The page labels this as our inference.
 */
export function rolesFromSpecs(specs: readonly string[]): Role[] {
  const r = new Set<Role>();
  for (const s of specs) r.add(/ozone-connect|consent-manager/.test(s) ? 'lfi' : 'tpp');
  return (['tpp', 'lfi'] as Role[]).filter((x) => r.has(x));
}

const NO_CHANGE =
  /\bno\s+(?:real-world impact|(?:(tpp|lfi|consumer|participant)s?(?:\s+or\s+(tpp|lfi)s?)?\s+)?(?:changes?|action)\s+(?:is|are)\s+required\b)/i;

/**
 * Which roles Nebras's impact text says need do nothing. "No TPP changes are
 * required" clears TPPs only; "No TPP or LFI action is required" clears both;
 * an unscoped "No consumer changes are required" or "No real-world impact"
 * clears the entry's own audience. A role Nebras does not name as the
 * entry's audience is never returned.
 */
export function noChangeFor(impact: string, audience: readonly Role[]): Role[] {
  const m = NO_CHANGE.exec(impact);
  if (!m) return [];
  const named = [m[1], m[2]]
    .filter(Boolean)
    .map((x) => x!.toLowerCase())
    .filter((x): x is Role => x === 'tpp' || x === 'lfi');
  const roles = named.length ? named : [...audience];
  return (['tpp', 'lfi'] as Role[]).filter((r) => roles.includes(r) && audience.includes(r));
}

/** Nebras's impact text says the change is Sandbox-only and production is unchanged. */
export const sandboxOnly = (impact: string) => /production behaviou?r is unchanged/i.test(impact);
