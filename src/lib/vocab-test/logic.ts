// The vocabulary-size test: a word's status from its latest answer, the estimate
// of how many list words are known, and when unknown words may be retested.
// Kept apart from review scheduling: test answers never touch review states.
import { addDays, parseISO, subDays } from "date-fns";
import { formatDate } from "../dates";
import { shuffle, type QuizOption } from "../quiz/distractors";

export type TestOutcome = "correct" | "wrong" | "dont_know";
export type TestResultRow = { cardId: string; firstResult: TestOutcome; lastResult: TestOutcome; lastOn: string };
export type WordStatus = "known" | "unknown" | "untested";

export const TEST_SET_SIZE = 50;
export const RETEST_AFTER_DAYS = 7;
export const MIN_TESTED_FOR_ESTIMATE = 50;

export type TestQuestion = {
  cardId: string;
  word: string;
  pos: string | null;
  meaning: string;
  example: string;
  options: QuizOption[];
};
export type TestAnswerInput = { cardId: string; choice: string | null };
export type TestAnswerResult = { ok: true; outcome: TestOutcome } | { ok: false };
export type TestSummary = {
  total: number;
  tested: number;
  estimate: { known: number; margin: number } | null;
  untested: number;
  retestable: number;
  nextRetestOn: string | null;
};

/** `choice` is the card id of the picked meaning; null is the "don't know" button. */
export function outcomeOf(cardId: string, choice: string | null): TestOutcome {
  if (choice === null) return "dont_know";
  return choice === cardId ? "correct" : "wrong";
}

export function wordStatus(lastResult: TestOutcome | undefined): WordStatus {
  if (lastResult === undefined) return "untested";
  return lastResult === "correct" ? "known" : "unknown";
}

/** A `?test=` value (or any untrusted input) as a status filter; anything else means no filter. */
export function parseWordStatus(value: unknown): WordStatus | undefined {
  return value === "known" || value === "unknown" || value === "untested" ? value : undefined;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Known words ≈ tested words known now (latest answers, minus the right answers
 * a four-choice guess would give: one per three wrong) plus the untested words
 * at the first-attempt rate. The margin is a 95% interval with the
 * finite-population correction, rounded to tens.
 */
export function estimateKnown(total: number, rows: readonly TestResultRow[]): { known: number; margin: number } | null {
  const n = rows.length;
  if (n < MIN_TESTED_FOR_ESTIMATE) return null;
  const count = (pick: (r: TestResultRow) => boolean) => rows.filter(pick).length;
  const knownTested = count((r) => r.lastResult === "correct") - count((r) => r.lastResult === "wrong") / 3;
  const p = clamp((count((r) => r.firstResult === "correct") - count((r) => r.firstResult === "wrong") / 3) / n, 0, 1);
  const known = clamp(Math.round(knownTested + Math.max(0, total - n) * p), 0, total);
  const margin =
    n >= total ? 0 : Math.round((1.96 * total * Math.sqrt(((p * (1 - p)) / n) * ((total - n) / (total - 1)))) / 10) * 10;
  return { known, margin };
}

function waitingSince(today: string): string {
  return formatDate(subDays(parseISO(today), RETEST_AFTER_DAYS));
}

/** Words not known at their latest answer, answered at least seven days ago. */
export function retestEligible(rows: readonly TestResultRow[], today: string): string[] {
  const cutoff = waitingSince(today);
  return rows.filter((r) => r.lastResult !== "correct" && r.lastOn <= cutoff).map((r) => r.cardId);
}

/** The day the earliest still-waiting unknown word becomes retestable; null when none is waiting. */
export function nextRetestOn(rows: readonly TestResultRow[], today: string): string | null {
  const cutoff = waitingSince(today);
  const waiting = rows.filter((r) => r.lastResult !== "correct" && r.lastOn > cutoff).map((r) => r.lastOn);
  if (waiting.length === 0) return null;
  const earliest = waiting.reduce((a, b) => (a < b ? a : b));
  return formatDate(addDays(parseISO(earliest), RETEST_AFTER_DAYS));
}

export function pickTestSet(ids: readonly string[], rng: () => number, size = TEST_SET_SIZE): string[] {
  return shuffle([...new Set(ids)], rng).slice(0, size);
}
