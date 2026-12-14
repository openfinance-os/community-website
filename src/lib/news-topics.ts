/**
 * Optional topic and rail tags for News items.
 *
 * `topics` groups stories that belong to a running theme with its own page.
 * `rail` says which payment or data rail a tagged story is about, so readers
 * can tell open finance from card-scheme work at a glance. Both are
 * hand-applied in front matter; an untagged item simply has no topic.
 */

export const NEWS_TOPICS = ['agentic'] as const;
export type NewsTopic = (typeof NEWS_TOPICS)[number];

export const NEWS_RAILS = ['open-finance', 'cards', 'policy', 'other'] as const;
export type NewsRail = (typeof NEWS_RAILS)[number];

export const TOPIC_LABELS: Record<NewsTopic, string> = {
  agentic: 'Agentic access',
};

export const RAIL_LABELS: Record<NewsRail, string> = {
  'open-finance': 'Open finance',
  cards: 'Cards',
  policy: 'Policy',
  other: 'Other',
};

export const TOPIC_PATHS: Record<NewsTopic, string> = {
  agentic: '/news/agentic/',
};

interface TaggedItem {
  data: { topics?: readonly NewsTopic[] };
}

export function hasTopic(item: TaggedItem, topic: NewsTopic): boolean {
  return item.data.topics?.includes(topic) ?? false;
}

export function railLabel(rail: NewsRail | undefined): string | undefined {
  return rail ? RAIL_LABELS[rail] : undefined;
}
