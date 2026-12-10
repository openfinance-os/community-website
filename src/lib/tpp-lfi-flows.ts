/**
 * MOCK — TPP-to-LFI call flows for the flow-explorer preview.
 *
 * The real per-TPP totals and LFI counts come from the Nebras What's Live
 * extract in the saved Watch payload (rolling 30-day window). The public
 * pages do not publish a per-pair breakdown, so this module splits each TPP's
 * total across the number of LFIs it is known to call using a seeded,
 * deterministic generator. Every pair figure it returns is ILLUSTRATIVE, never
 * an observation. The per-TPP totals and LFI counts it returns match the
 * source exactly (unit-tested).
 */
import savedPayload from '../../data/watch/payload.json';

type WhatsLiveTpp = [string, string, string | null, number, number];

export interface FlowNode {
  id: string;
  label: string;
  fullName: string;
  side: 'tpp' | 'lfi';
  kind?: 'bank' | 'insurer';
  status?: string;
  calls: number;
}

export interface FlowLink {
  tpp: string;
  lfi: string;
  calls: number;
}

export interface FlowModel {
  asOf: string;
  window: string;
  source: string;
  tpps: FlowNode[];
  lfis: FlowNode[];
  links: FlowLink[];
}

/** LFIs that carry public-log traffic, with a relative size used to weight the mock split. */
const LFI_UNIVERSE: { id: string; label: string; kind: 'bank' | 'insurer'; logKey: string }[] = [
  { id: 'adib', label: 'ADIB', kind: 'bank', logKey: 'ADIB' },
  { id: 'mashreq', label: 'Mashreq', kind: 'bank', logKey: 'Mashreq' },
  { id: 'wio', label: 'Wio Bank', kind: 'bank', logKey: 'WIO Bank' },
  { id: 'fab', label: 'FAB', kind: 'bank', logKey: 'First Abu Dhabi Bank' },
  { id: 'hsbc', label: 'HSBC', kind: 'bank', logKey: 'HSBC (Retail)' },
  { id: 'dib', label: 'DIB', kind: 'bank', logKey: 'Dubai Islamic Bank' },
  { id: 'cbd', label: 'CBD', kind: 'bank', logKey: 'Commercial Bank of Dubai' },
  { id: 'enbd', label: 'Emirates NBD', kind: 'bank', logKey: 'Emirates NBD' },
  { id: 'adcb', label: 'ADCB', kind: 'bank', logKey: 'ADCB' },
  { id: 'liv', label: 'Liv', kind: 'bank', logKey: 'Liv (digital bank)' },
  { id: 'nbf', label: 'NBF', kind: 'bank', logKey: 'National Bank of Fujairah' },
  {
    id: 'scb',
    label: 'Standard Chartered',
    kind: 'bank',
    logKey: 'Standard Chartered Bank (Retail)',
  },
  {
    id: 'alain',
    label: 'Al Ain Ahlia Ins.',
    kind: 'insurer',
    logKey: 'Alain Ahlia Insurance Company',
  },
  { id: 'orient', label: 'Orient Insurance', kind: 'insurer', logKey: 'Orient Insurance PJSC' },
];

/** Short display names, plus the LFIs a bank-run TPP would not call (itself). */
const TPP_META: Record<string, { label: string; self?: string[] }> = {
  'LEAN TECH': { label: 'Lean Tech' },
  'WIO BANK': { label: 'Wio Bank', self: ['wio'] },
  'COMMERCIAL BANK OF DUBAI': { label: 'CBD', self: ['cbd'] },
  'SPARE DIGITAL TECHNOLOGIES LLC S.O.C': { label: 'Spare' },
  'ABU DHABI ISLAMIC BANK P.J.S.C': { label: 'ADIB', self: ['adib'] },
  'EMIRATES NBD BANK PJSC': { label: 'Emirates NBD', self: ['enbd', 'liv'] },
  'MERCURY PAYMENTS SERVICES LLC': { label: 'Mercury Pay' },
  'PAY TEN PAYMENT SERVICES PROVIDER LLC': { label: 'PayTen' },
  'HSBC BANK MIDDLE EAST LIMITED': { label: 'HSBC', self: ['hsbc'] },
  'MASHREQ BANK PSC': { label: 'Mashreq', self: ['mashreq'] },
  'ALAIN AHLIA INSURANCE COMPANY': { label: 'Al Ain Ahlia', self: ['alain'] },
  'STANDARD CHARTERED BANK': { label: 'Std Chartered', self: ['scb'] },
  'ABU DHABI COMMERCIAL BANK PBJC': { label: 'ADCB', self: ['adcb'] },
  NYMCARD: { label: 'NymCard' },
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Split `total` into `weights.length` integer parts, each at least 1, by largest remainder. */
function apportion(total: number, weights: number[]): number[] {
  const n = weights.length;
  if (total < n) throw new Error(`cannot give ${n} LFIs at least one call from ${total}`);
  const rest = total - n;
  const sum = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => (w / sum) * rest);
  const parts = raw.map(Math.floor);
  let left = rest - parts.reduce((a, b) => a + b, 0);
  raw
    .map((r, i) => [r - Math.floor(r), i] as const)
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left > 0) {
        parts[i]++;
        left--;
      }
    });
  return parts.map((p) => p + 1);
}

export function buildFlowModel(
  payload = savedPayload as unknown as {
    whatsLive: { asOf: string; tppWindow: string; source: string; tpps: WhatsLiveTpp[] };
    lfi: (string | number)[][];
  }
): FlowModel {
  const wl = payload.whatsLive;
  const volume = new Map(payload.lfi.map((r) => [String(r[0]), Number(r[1])]));
  const links: FlowLink[] = [];

  const tpps: FlowNode[] = wl.tpps.map(([name, status, , calls, lfiCount]) => {
    const meta = TPP_META[name] ?? { label: name };
    const id = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const rand = mulberry32(hash(name));
    const insurer = /INSURANCE/.test(name);
    const pool = LFI_UNIVERSE.filter(
      (l) =>
        !(meta.self ?? []).includes(l.id) && (insurer ? l.kind === 'insurer' : l.kind === 'bank')
    ).map((l) => ({ ...l, w: Math.pow(volume.get(l.logKey) ?? 1000, 0.7) }));
    const k = Math.min(lfiCount, pool.length);
    // Weighted sampling without replacement, larger LFIs more likely.
    const picked: typeof pool = [];
    const bag = [...pool];
    for (let i = 0; i < k; i++) {
      const sum = bag.reduce((a, b) => a + b.w, 0);
      let r = rand() * sum;
      let j = 0;
      while (j < bag.length - 1 && r > bag[j].w) r -= bag[j++].w;
      picked.push(bag.splice(j, 1)[0]);
    }
    const weights = picked.map((p) => p.w * (0.25 + rand() * rand() * 3));
    apportion(calls, weights).forEach((c, i) =>
      links.push({ tpp: id, lfi: picked[i].id, calls: c })
    );
    return { id, label: meta.label, fullName: name, side: 'tpp', status, calls };
  });

  const inbound = new Map<string, number>();
  for (const l of links) inbound.set(l.lfi, (inbound.get(l.lfi) ?? 0) + l.calls);
  const lfis: FlowNode[] = LFI_UNIVERSE.filter((l) => inbound.has(l.id))
    .map((l) => ({
      id: l.id,
      label: l.label,
      fullName: l.label,
      side: 'lfi' as const,
      kind: l.kind,
      calls: inbound.get(l.id) ?? 0,
    }))
    .sort((a, b) => b.calls - a.calls);

  return { asOf: wl.asOf, window: wl.tppWindow, source: wl.source, tpps, lfis, links };
}
