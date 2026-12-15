import { describe, expect, it } from 'vitest';
import { chainNodes, DEFAULT_RUNG, rungs, sources } from '../agentic-access';
import { hasTopic, NEWS_RAILS, RAIL_LABELS, railLabel, TOPIC_LABELS } from '../news-topics';

const nodeIds = chainNodes.map((node) => node.id);

describe('agentic access ladder', () => {
  it('has five rungs, numbered 0 to 4, with unique ids', () => {
    expect(rungs.map((rung) => rung.level)).toEqual([0, 1, 2, 3, 4]);
    expect(new Set(rungs.map((rung) => rung.id)).size).toBe(rungs.length);
    expect(rungs.some((rung) => rung.id === DEFAULT_RUNG)).toBe(true);
  });

  it('only links hops between neighbouring nodes in the chain', () => {
    for (const rung of rungs) {
      for (const hop of rung.hops) {
        expect(nodeIds.indexOf(hop.to) - nodeIds.indexOf(hop.from), `${rung.id} ${hop.from}`).toBe(
          1
        );
      }
    }
  });

  it('cites a published source for every hop the Standards define', () => {
    for (const rung of rungs) {
      for (const hop of rung.hops.filter((h) => !h.outsideStandards)) {
        expect(hop.source, `${rung.id} ${hop.from}→${hop.to}`).toBeDefined();
        expect(sources[hop.source!]).toBeDefined();
      }
      for (const item of rung.accountability) {
        expect(sources[item.source]).toBeDefined();
      }
    }
  });

  it('describes the rules without assessing them', () => {
    // Editorial rule for this page: describe published mechanics, never judge
    // what the rules lack or should say.
    const text = JSON.stringify(rungs).toLowerCase();
    for (const word of [
      ' should ',
      ' gap',
      ' lacks',
      ' lacking',
      ' missing',
      ' absent',
      ' ought',
      ' must change',
      ' fails to',
      ' no agent-specific',
    ]) {
      expect(text.includes(word), `found "${word.trim()}"`).toBe(false);
    }
  });

  it('only links https sources', () => {
    for (const source of Object.values(sources)) {
      expect(source.href.startsWith('https://')).toBe(true);
    }
  });
});

describe('news topics', () => {
  it('labels every topic and rail', () => {
    expect(TOPIC_LABELS.agentic).toBe('Agentic access');
    for (const rail of NEWS_RAILS) expect(RAIL_LABELS[rail]).toBeTruthy();
    expect(railLabel(undefined)).toBeUndefined();
    expect(railLabel('cards')).toBe('Cards');
  });

  it('matches tagged items only', () => {
    expect(hasTopic({ data: { topics: ['agentic'] } }, 'agentic')).toBe(true);
    expect(hasTopic({ data: { topics: [] } }, 'agentic')).toBe(false);
    expect(hasTopic({ data: {} }, 'agentic')).toBe(false);
  });
});
