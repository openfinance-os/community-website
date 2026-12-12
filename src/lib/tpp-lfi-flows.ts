/**
 * Who calls whom: TPP-to-LFI call counts for the flow explorer
 * (/observatory/watch/flows/).
 *
 * Read from the saved Watch payload. `whatsLive.pairs` is written by
 * tools/watch/whats_live.py from the Nebras public API log: calls to
 * open-finance/* per TPP name and LFI log key, in the same rolling 30-day
 * window as the What's Live TPP table. Log keys are named through
 * data/watch/entities.json. Rows with no LFI key are not in any pair, so a
 * TPP's pairs can add up to less than its total; the difference is reported,
 * never spread across LFIs.
 */
import savedPayload from '../../data/watch/payload.json';
import entities from '../../data/watch/entities.json';

type WhatsLiveTpp = [string, string, string | null, number, number];
type WhatsLivePair = [string, string, number, Record<string, number>];

export interface FlowNode {
  id: string;
  label: string;
  fullName: string;
  side: 'tpp' | 'lfi';
  kind?: string;
  status?: string;
  confirmed?: boolean;
  /** LFI only: the customer segment the log key's own name gives. */
  segment?: Segment;
  calls: number;
  /** TPP only: calls in the window that carry no LFI key. */
  unkeyed?: number;
}

export interface FlowLink {
  tpp: string;
  lfi: string;
  calls: number;
  families: Record<string, number>;
}

/**
 * Some banks run separate authorisation servers for retail and business
 * customers, and the log keys them apart. A key is tagged only where the split
 * is visible in the log itself: the key name says retail or names a business
 * segment, or the same bank also logs a business-named key beside it (HSBC,
 * CBD, ADCB). Every other key, including a bank's only key (ADIB, Mashreq,
 * DIB, Emirates NBD), insurers and unmapped keys, is `unsplit`: it can carry
 * any customer, so its business share is not published. A segment tag is the
 * bank's own label, not a check of who the customer is.
 */
export type Segment = 'retail' | 'business' | 'unsplit';

export const SEGMENT_KEYS: Record<string, Exclude<Segment, 'unsplit'>> = {
  'uae-fabretail': 'retail',
  'uae-wioretail': 'retail',
  'uae-scretail': 'retail',
  'uae-hsbcrt': 'retail',
  'uae-cbdrt': 'retail',
  'uae-adcbrt': 'retail',
  'uae-fabbusiness': 'business',
  'uae-wiosme': 'business',
  'uae-hsbcws': 'business',
  'uae-cbdcorp': 'business',
  'uae-adcbsme': 'business',
};

export function segmentOf(key: string): Segment {
  return SEGMENT_KEYS[key] ?? 'unsplit';
}

export interface FlowModel {
  asOf: string;
  window: string;
  source: string;
  tpps: FlowNode[];
  lfis: FlowNode[];
  links: FlowLink[];
  /** Calls per segment across all pairs. */
  segments: Record<Segment, number>;
}

interface Entity {
  name: string;
  short: string;
  kind: string;
  confirmed: boolean;
}

/** Readable names for the TPP legal names the log carries. */
const TPP_LABELS: Record<string, string> = {
  'LEAN TECH': 'Lean Tech',
  'WIO BANK': 'WIO Bank',
  'COMMERCIAL BANK OF DUBAI': 'CBD',
  'SPARE DIGITAL TECHNOLOGIES LLC S.O.C': 'Spare',
  'ABU DHABI ISLAMIC BANK P.J.S.C': 'ADIB',
  'EMIRATES NBD BANK PJSC': 'Emirates NBD',
  'MERCURY PAYMENTS SERVICES LLC': 'Mercury Pay',
  'PAY TEN PAYMENT SERVICES PROVIDER LLC': 'PayTen',
  'HSBC BANK MIDDLE EAST LIMITED': 'HSBC',
  'MASHREQ BANK PSC': 'Mashreq',
  'ALAIN AHLIA INSURANCE COMPANY': 'Alain Ahlia',
  'STANDARD CHARTERED BANK': 'Std Chartered',
  'ABU DHABI COMMERCIAL BANK PBJC': 'ADCB',
  NYMCARD: 'NymCard',
};

export function titleCase(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(llc|pjsc|psc|ltd)\b\.?|\bp\.j\.s\.c\b\.?|\bs\.o\.c\b\.?/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function buildFlowModel(
  payload = savedPayload as unknown as {
    whatsLive: {
      asOf: string;
      tppWindow: string;
      source: string;
      tpps: WhatsLiveTpp[];
      pairs?: WhatsLivePair[];
    };
  },
  logKeys = (entities as unknown as { logKeys: Record<string, Entity> }).logKeys
): FlowModel {
  const wl = payload.whatsLive;
  const pairs = wl.pairs ?? [];
  const tppId = new Map(wl.tpps.map(([name]) => [name, slug(name)]));
  const ids = [...tppId.values()];
  const dup = ids.find((id, i) => ids.indexOf(id) !== i);
  if (dup) throw new Error(`Two What's Live TPP names share the id "${dup}"`);

  const links: FlowLink[] = pairs
    .filter(([tpp]) => tppId.has(tpp))
    .map(([tpp, key, calls, families]) => ({
      tpp: tppId.get(tpp)!,
      lfi: key,
      calls,
      families,
    }));

  const keyed = new Map<string, number>();
  for (const l of links) keyed.set(l.tpp, (keyed.get(l.tpp) ?? 0) + l.calls);

  const tpps: FlowNode[] = wl.tpps.map(([name, status, , calls]) => {
    const id = tppId.get(name)!;
    return {
      id,
      label: TPP_LABELS[name] ?? titleCase(name),
      fullName: name,
      side: 'tpp',
      status,
      calls,
      unkeyed: calls - (keyed.get(id) ?? 0),
    };
  });

  const inbound = new Map<string, number>();
  for (const l of links) inbound.set(l.lfi, (inbound.get(l.lfi) ?? 0) + l.calls);
  const lfis: FlowNode[] = [...inbound]
    .map(([key, calls]) => {
      const e = logKeys[key];
      return {
        id: key,
        label: e?.short ?? key,
        fullName: e?.name ?? key,
        side: 'lfi' as const,
        kind: e?.kind ?? 'unknown',
        confirmed: e?.confirmed ?? false,
        segment: segmentOf(key),
        calls,
      };
    })
    .sort((a, b) => b.calls - a.calls);

  const segments: Record<Segment, number> = { retail: 0, business: 0, unsplit: 0 };
  for (const n of lfis) segments[n.segment!] += n.calls;

  return { asOf: wl.asOf, window: wl.tppWindow, source: wl.source, tpps, lfis, links, segments };
}
