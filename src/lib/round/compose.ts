// Which patterns and which words make up a day's round. Pure: the caller loads
// the data and passes it in. Relative imports only, as in src/lib/patterns.
import type { VocabLevel, VocabSource } from "../../db/schema";

export const WORDS_PER_ROUND = 5;
export const MAX_DUE_PATTERNS = 6;
export const PRACTICE_PATTERNS = 3;

/** Fewer new patterns on days with more due ones, so a round stays under ten minutes. */
export function newPatternCount(dueTotal: number): number {
  if (dueTotal <= 2) return 3;
  if (dueTotal <= 4) return 2;
  if (dueTotal <= MAX_DUE_PATTERNS) return 1;
  return 0;
}

export type PatternPlan = { due: string[]; fresh: string[]; practice: string[] };

/**
 * `dueIds` come oldest due date first, then lowest box. Due patterns beyond six
 * wait for another day. Practice patterns only fill a day that would otherwise be
 * empty, so there is a round every day.
 */
export function planPatterns(input: {
  dueIds: string[];
  unstartedIds: string[];
  leastRecentIds: string[];
}): PatternPlan {
  const due = input.dueIds.slice(0, MAX_DUE_PATTERNS);
  const fresh = input.unstartedIds.slice(0, newPatternCount(input.dueIds.length));
  const practice = due.length === 0 && fresh.length === 0 ? input.leastRecentIds.slice(0, PRACTICE_PATTERNS) : [];
  return { due, fresh, practice };
}

export type WordInfo = { id: string; level: VocabLevel; source: VocabSource; oxford: boolean };
/** A word's vocabulary-test result; a word with no entry is untested. */
export type TestStatus = "known" | "unknown";

/** 1 due for review, 2 never reviewed and failed the test, 3 never reviewed and untested, 4 the rest. */
export function wordTier(input: { dueDate?: string; test?: TestStatus; today: string }): 1 | 2 | 3 | 4 {
  if (input.dueDate !== undefined) return input.dueDate <= input.today ? 1 : 4;
  if (input.test === "unknown") return 2;
  if (input.test === undefined) return 3;
  return 4;
}

/** The user's own words and Oxford 3000 words come before the rest. */
function inFocus(card: WordInfo): boolean {
  return card.source === "user" || card.oxford;
}

/** A2–B1 first, then B2; A1 last, since an A2 learner knows most of it. */
function levelRank(card: WordInfo): number {
  if (card.level === "A2" || card.level === "B1") return 0;
  return card.level === "B2" ? 1 : 2;
}

/**
 * The day's words, chosen from the words in the day's sentences: lowest tier
 * first, then the user's own words and Oxford 3000 words, then A2–B1, B2, A1,
 * then order of appearance. A short list is topped up with other due words,
 * oldest first.
 */
export function pickRoundWords(input: {
  candidateIds: string[];
  cards: Map<string, WordInfo>;
  dueDates: Map<string, string>;
  tests: Map<string, TestStatus>;
  otherDueIds: string[];
  today: string;
  size?: number;
}): string[] {
  const size = input.size ?? WORDS_PER_ROUND;
  const ranked = [...new Set(input.candidateIds)]
    .filter((id) => input.cards.has(id))
    .map((id, order) => ({
      id,
      order,
      tier: wordTier({ dueDate: input.dueDates.get(id), test: input.tests.get(id), today: input.today }),
      focus: inFocus(input.cards.get(id)!),
      level: levelRank(input.cards.get(id)!),
    }))
    .sort((a, b) => a.tier - b.tier || Number(b.focus) - Number(a.focus) || a.level - b.level || a.order - b.order);

  const chosen = ranked.slice(0, size).map((w) => w.id);
  for (const id of input.otherDueIds) {
    if (chosen.length >= size) break;
    if (input.cards.has(id) && !chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}
