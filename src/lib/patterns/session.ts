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

export function newPatternLimit(dueCount: number, introducedToday: number, sessionLimit: number): number {
  return Math.max(0, Math.min(NEW_PATTERNS_PER_DAY - introducedToday, sessionLimit - dueCount));
}
