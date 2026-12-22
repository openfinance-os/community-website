/** The national directories the site reads itself, in one shape. */
import { participantUrl } from './participant-identity';
import directories from '../../data/markets/directories.json';
import snapshot from '../../data/observatory/snapshots/latest.json';

export interface DirectoryEntry {
  name: string;
  /** Names customers know, shortest first, when the directory gives them. */
  brands?: string[];
  publishes: string[];
}
export interface UaeEntry extends DirectoryEntry {
  href: string;
}
export interface MarketDirectories {
  BR: {
    observed: string;
    source: string;
    servers: number;
    families: Record<string, number>;
    entries: DirectoryEntry[];
  };
  AU: { observed: string; source: string; recipients: number; entries: DirectoryEntry[] };
}

export const { BR: brazil, AU: australia } = directories as MarketDirectories;

const UAE_GROUPS: Record<string, string> = {
  accounts: 'Account data',
  payments: 'Payments',
  insurance: 'Insurance',
};
const named = (value: string | undefined) => (value && value !== '—' ? value : '');

export const uae = {
  observed: snapshot.production.timestamp.slice(0, 10),
  source: 'https://data.directory.openfinance.ae/participants',
  entries: snapshot.production.participants.map((p): UaeEntry => ({
    name: named(p.name) || named(p.legalName),
    href: participantUrl(p),
    publishes: p.apiFamilies
      .map((family) => UAE_GROUPS[family])
      .filter(Boolean)
      .sort(),
  })),
};
export const publishing = (entries: DirectoryEntry[], group: string) =>
  entries.filter((entry) => entry.publishes.includes(group)).length;

const plainWords = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const COMMON = new Set(
  'banco bco banking brasil instituicao pagamento financeira cooperativa sociedade credito ltda conta'.split(
    ' '
  )
);
/**
 * The name to show for an entry. An institution can list several brands, some of
 * them side products, so the brand has to share a word with the registered name.
 */
export function displayName({ name, brands = [] }: DirectoryEntry): string {
  if (brands.length < 2) return brands[0] ?? name;
  const registered = plainWords(name);
  return (
    brands.find((b) => registered.join(' ').includes(plainWords(b).join(' '))) ??
    brands.find((b) =>
      plainWords(b).some((w) => w.length > 2 && !COMMON.has(w) && registered.includes(w))
    ) ??
    name
  );
}
