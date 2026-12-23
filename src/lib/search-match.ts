/**
 * How the search box decides what matches and in which order. Runs in the browser.
 * Every word typed has to be found. Only when nothing has all of them do we fall
 * back to a one-letter typo, then to results that have some of the words.
 */
export type SearchType = 'participant' | 'news' | 'page' | 'resource' | 'standard';

export interface SearchItem {
  type: SearchType;
  title: string;
  description?: string;
  url: string;
  meta?: string;
  searchTerms?: string[];
  /** Searched, but not shown in the result. */
  body?: string;
}

const LIMIT = 15;
/** One term such as "errata" matches dozens of changes. Leave room for the rest. */
const STANDARDS_LIMIT = 6;

const clean = (s: string) => s.toLowerCase().trim();
/** "v2.1-errata3" gives v2, 1, errata3, and also errata and 3. */
const wordsOf = (s: string) => {
  const words = s.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return [...words, ...words.flatMap((w) => w.match(/\p{L}+|\p{N}+/gu) ?? [])];
};

const oneLetterOff = (word: string, query: string) => {
  if (query.length < 4 || Math.abs(word.length - query.length) > 1) return false;
  let i = 0;
  while (i < word.length && word[i] === query[i]) i++;
  const rest = (a: number, b: number) => word.slice(i + a) === query.slice(i + b);
  return rest(1, 1) || rest(1, 0) || rest(0, 1);
};

/** 0 to 100 for one word in one text. Short words have to start a word: "uk" is not "duke". */
function scoreWord(text: string, word: string, typos: boolean): number {
  const words = wordsOf(text);
  if (words.includes(word)) return 80;
  if (words.some((w) => w.startsWith(word))) return 70;
  if (word.length > 3 && text.includes(word)) return 60;
  // A version such as "v2.1" is split into words above, so look for it whole.
  if (/[^\p{L}\p{N}]/u.test(word) && text.includes(word)) return 70;
  if (typos && words.some((w) => oneLetterOff(w, word))) return 30;
  return 0;
}

/** "adcb" finds Abu Dhabi Commercial Bank. */
const isAcronym = (title: string, query: string) =>
  /^\p{L}{3,6}$/u.test(query) &&
  title
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .startsWith(query);

function scoreItem(item: SearchItem, query: string, typos: boolean, needAll: boolean): number {
  const title = clean(item.title);
  if (title === query) return 100;
  if (isAcronym(title, query)) return 85;

  const fields: [string, number][] = [
    [title, 1],
    ...(item.searchTerms ?? []).map((t): [string, number] => [clean(t), 0.9]),
    [clean(item.description ?? ''), 0.8],
    [clean(item.meta ?? ''), 0.6],
    [clean(item.body ?? ''), 0.5],
  ];
  // "payments" also finds "payment".
  const words = query
    .split(/\s+/)
    .map((w) => (/^\p{L}{4,}[^s\P{L}]s$/u.test(w) ? w.slice(0, -1) : w));
  const scores = words.map((word) =>
    Math.max(...fields.map(([text, weight]) => scoreWord(text, word, typos) * weight))
  );
  const found = scores.filter((s) => s > 0).length;
  if (!found || (needAll && found < words.length)) return 0;
  const phrase = words.length > 1 && title.includes(query) ? 15 : 0;
  const start = title.startsWith(query) ? 10 : 0;
  return scores.reduce((a, b) => a + b, 0) / words.length + phrase + start;
}

export function searchItems(items: SearchItem[], input: string): SearchItem[] {
  const query = clean(input);
  if (!query) return [];
  for (const [typos, needAll] of [
    [false, true],
    [true, true],
    [true, false],
  ]) {
    const found = items
      .map((item) => ({ item, score: scoreItem(item, query, typos, needAll) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);
    if (!found.length) continue;
    let standards = 0;
    return found
      .map((x) => x.item)
      .filter((item) => item.type !== 'standard' || ++standards <= STANDARDS_LIMIT)
      .slice(0, LIMIT);
  }
  return [];
}
