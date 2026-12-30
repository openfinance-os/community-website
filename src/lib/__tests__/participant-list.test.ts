import { describe, expect, it } from 'vitest';
import { buildParticipantList, participantGroup, type WhatsLive } from '../participant-list';
import { getDirectoryRecords } from '../observatory-data';
import type { DirectoryRecord } from '../coverage';

const record = (name: string, roles: string[], legalName = name): DirectoryRecord => ({
  key: `production:${name}`,
  id: name,
  name,
  legalName,
  environment: 'production',
  observedAt: '2026-12-30T00:00:00Z',
  source: 'https://data.directory.openfinance.ae',
  profileUrl: `/observatory/participant/${name}`,
  issuerPublished: false,
  roles,
  families: [],
  resources: [],
});
const live = (over: Partial<WhatsLive>): WhatsLive => ({
  asOf: '2026-12-29',
  source: 'https://example.test',
  lfis: [],
  tpps: [],
  ...over,
});

describe('participant list', () => {
  it('groups registrations by role, then by profile or name', () => {
    expect(participantGroup(record('Some Bank', ['LFI', 'BDSP', 'BSIP']))).toBe('bank');
    expect(participantGroup(record('Cover Co', ['LFI', 'ISP']))).toBe('insurer');
    expect(participantGroup(record('Zurich', ['LFI']))).toBe('insurer');
    expect(participantGroup(record('Pay Co', ['BDSP', 'BSIP']))).toBe('provider');
    expect(participantGroup(record('Tool Co', ['TSP', 'BDSP']))).toBe('technical');
    expect(participantGroup(record('Money House', ['LFI']))).toBe('other');
  });

  it('keeps the first go-live date and never marks a testing row as live', () => {
    const { participants } = buildParticipantList(
      [record('Alpha', ['LFI', 'BDSP'], 'ALPHA BANK P.J.S.C')],
      live({
        lfis: [
          ['Alpha app', 'Alpha', 'live', '2026-05-01'],
          ['Alpha', 'Alpha', 'live', '2026-02-01'],
        ],
        tpps: [['ALPHA BANK P.J.S.C', 'testing', null]],
      })
    );
    expect(participants[0].liveSince).toBe('2026-02-01');
    expect(participants[0].providerLiveSince).toBeNull();
  });

  it('reports a live name that matches no registration', () => {
    const { unmatched } = buildParticipantList(
      [record('Alpha', ['LFI'])],
      live({ tpps: [['NEW NAME LLC', 'live', '2026-06-01']] })
    );
    expect(unmatched).toEqual(['new name llc']);
  });

  it('lists every production registration once', () => {
    const records = getDirectoryRecords();
    const { participants } = buildParticipantList(records);
    const production = records.filter((r) => r.environment === 'production');
    expect(participants.map((p) => p.id).sort()).toEqual(production.map((r) => r.id).sort());
  });
});
