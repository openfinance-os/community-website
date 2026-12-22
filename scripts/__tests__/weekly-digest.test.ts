import { describe, expect, it } from 'vitest';
import { buildDigest, digestLine } from '../weekly-digest';

describe('weekly digest', () => {
  it('summarises a resource change instead of printing both declarations', () => {
    const line = digestLine({
      date: '2026-12-10',
      type: 'resource_changed',
      participantId: 'x',
      name: 'Example Bank',
      detail:
        'Before: atm v2.0; certification=Certified; complete=true. After: atm v2.0; certification=Certified; complete=true | atm v2.1; certification=Self-Certified; complete=true.',
    });
    expect(line).toContain('Example Bank had resource declarations change');
    expect(line).toContain('v2.1 added)');
    expect(line).not.toMatch(/Before:|certification=/);
  });

  it('never publishes a declaration dump or a line without a participant', () => {
    const { markdown } = buildDigest();
    expect(markdown).not.toMatch(/Before:|certification=/);
    expect(markdown).not.toMatch(/\*\* — — /);
  });
});
