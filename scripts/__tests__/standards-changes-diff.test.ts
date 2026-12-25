import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, without types
import { diffEntries } from '../standards-changes-diff.mjs';

const file = (...entries: { id: string; text: string }[]) => ({ entries });

describe('standards-changes-diff', () => {
  it('sorts entries into added, changed and removed, by id', () => {
    const d = diffEntries(
      file({ id: 'a', text: 'same' }, { id: 'b', text: 'old' }, { id: 'c', text: 'gone' }),
      file({ id: 'd', text: 'new' }, { id: 'b', text: 'reworded' }, { id: 'a', text: 'same' })
    );
    expect(d.added.map((e: { id: string }) => e.id)).toEqual(['d']);
    expect(d.changed).toEqual([
      { before: { id: 'b', text: 'old' }, after: { id: 'b', text: 'reworded' } },
    ]);
    expect(d.removed.map((e: { id: string }) => e.id)).toEqual(['c']);
    expect(d.total).toBe(3);
  });

  it('reports nothing when only the order moved', () => {
    const [a, b] = [
      { id: 'a', text: '1' },
      { id: 'b', text: '2' },
    ];
    expect(diffEntries(file(a, b), file(b, a)).total).toBe(0);
  });
});
