// Pure rules for what a pattern review shows. Relative imports only, so tests
// and scripts can load it outside Next.
import { SENTENCES_PER_PATTERN } from "./content";
import type { ReviewResult } from "../../db/schema";

export const NEW_PATTERNS_PER_DAY = 3;

/** 1-based position of the sentence to show at this pattern's next review. */
export function nextPosition(current: number, result: ReviewResult, isIntro: boolean): number {
  // The model sentence was only shown so far; next time it is recalled.
  if (isIntro) return 1;
  if (result === "again") return current;
  return (current % SENTENCES_PER_PATTERN) + 1;
}

const MIN_RATING_GAP_MS = 400;

/** A new pattern's rating buttons sit where the previous card's were, so the
 * second half of a double press would rate a card nobody has seen. */
export function isAccidentalRating(previousRatingAt: number | null, now: number): boolean {
  return previousRatingAt !== null && now - previousRatingAt < MIN_RATING_GAP_MS;
}

export function newPatternLimit(dueCount: number, introducedToday: number, sessionLimit: number): number {
  return Math.max(0, Math.min(NEW_PATTERNS_PER_DAY - introducedToday, sessionLimit - dueCount));
}
