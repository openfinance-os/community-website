/**
 * The plain list of who is in UAE Open Finance (/observatory/participants/):
 * production-directory registrations, grouped by what each one is, with the
 * commercial go-live dates the Watch reads from the public What's Live table.
 */
import savedPayload from '../../data/watch/payload.json';
import participantProfiles from '../../data/participants/profiles.json';
import entities from '../../data/watch/entities.json';
import type { DirectoryRecord } from './coverage';

export type ParticipantGroup = 'bank' | 'insurer' | 'provider' | 'technical' | 'other';

export interface ListedParticipant {
  id: string;
  name: string;
  /** Name in full where `name` is short: the common name, else the legal name. */
  fullName: string | null;
  profileUrl: string;
  group: ParticipantGroup;
  roles: string[];
  families: string[];
  /** Commercial go-live as a bank or insurer that providers can call. */
  liveSince: string | null;
  /** Commercial go-live as a third-party provider that calls others. */
  providerLiveSince: string | null;
}

/** What's Live rows: [log label, directory name, status, live since, ...]. */
type LiveLfi = [string, string, string, string | null, ...unknown[]];
/** What's Live rows: [log name, status, live since, ...]. */
type LiveTpp = [string, string, string | null, ...unknown[]];

export interface WhatsLive {
  asOf: string;
  source: string;
  lfis: LiveLfi[];
  tpps: LiveTpp[];
}

/** Log names that differ from both directory names of the same organisation. */
const LOG_NAMES: Record<string, string> = {
  'lean tech': 'lean technologies',
  nymcard: 'nymcard payment services l l c',
};

/** Directory records too bare to place by role or name alone. */
const KNOWN_GROUPS: Record<string, ParticipantGroup> = {
  '37f353bf-0f2a-48f2-8c5a-10b40b7bc7b3': 'bank', // EIB holds only the LFI role
};

const normalise = (name: string) => {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  return LOG_NAMES[clean] ?? clean;
};

export function participantGroup(
  record: Pick<DirectoryRecord, 'id' | 'name' | 'legalName' | 'roles'>
): ParticipantGroup {
  if (KNOWN_GROUPS[record.id]) return KNOWN_GROUPS[record.id];
  const has = (role: string) => record.roles.includes(role);
  const names = `${record.name} ${record.legalName}`;
  const type = (participantProfiles as Record<string, { type?: string }>)[record.name]?.type ?? '';
  if (has('LFI')) {
    if (has('ISP') || type === 'insurance' || /insurance|takaful/i.test(names)) return 'insurer';
    if (type.endsWith('bank') || /bank/i.test(names)) return 'bank';
    return 'other';
  }
  if (has('TSP')) return 'technical';
  if (has('BDSP') || has('BSIP') || has('ISP') || has('TPP')) return 'provider';
  return 'other';
}

function fullName(record: DirectoryRecord): string | null {
  const known = (entities.orgs as Record<string, { name?: string }>)[record.name]?.name?.replace(
    /\s*\(.*\)$/,
    ''
  );
  return (
    [known, record.legalName].find((name) => name && normalise(name) !== normalise(record.name)) ??
    null
  );
}

export function buildParticipantList(
  records: DirectoryRecord[],
  whatsLive: WhatsLive = (savedPayload as unknown as { whatsLive: WhatsLive }).whatsLive
) {
  const earliest = (rows: [string, string | null][]) => {
    const dates = new Map<string, string>();
    for (const [name, date] of rows) {
      if (!date) continue;
      const key = normalise(name);
      const known = dates.get(key);
      if (!known || date < known) dates.set(key, date);
    }
    return dates;
  };
  const lfiDates = earliest(
    whatsLive.lfis.filter((row) => row[2] === 'live').map((row) => [row[1], row[3]])
  );
  const tppDates = earliest(
    whatsLive.tpps.filter((row) => row[1] === 'live').map((row) => [row[0], row[2]])
  );
  const matched = new Set<string>();
  const dateFor = (record: DirectoryRecord, dates: Map<string, string>, side: string) => {
    for (const name of [record.name, record.legalName]) {
      const key = normalise(name);
      const date = dates.get(key);
      if (date) {
        matched.add(`${side}:${key}`);
        return date;
      }
    }
    return null;
  };

  const participants: ListedParticipant[] = records
    .filter((record) => record.environment === 'production')
    .map((record) => {
      const group = participantGroup(record);
      const technical = group === 'technical';
      return {
        id: record.id,
        name: record.name,
        fullName: fullName(record),
        profileUrl: record.profileUrl,
        group,
        roles: record.roles,
        families: record.families,
        liveSince: record.roles.includes('LFI') ? dateFor(record, lfiDates, 'lfi') : null,
        providerLiveSince: technical ? null : dateFor(record, tppDates, 'tpp'),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));

  // A live organisation whose name matches no registration must not vanish.
  const unmatched = [
    ...[...lfiDates.keys()].filter((key) => !matched.has(`lfi:${key}`)),
    ...[...tppDates.keys()].filter((key) => !matched.has(`tpp:${key}`)),
  ];
  return { participants, unmatched, liveAsOf: whatsLive.asOf, liveSource: whatsLive.source };
}
