// A day's round: its shape, which item comes next, and how answers score.
// The round is stored as its plan plus the list of answers, so every rule here
// is computed from those two and a round resumes anywhere, on any device.
import { parseISO, subDays } from "date-fns";
import { formatDate } from "../dates";
import { SENTENCES_PER_PATTERN } from "../patterns/content";
import type { Scene } from "../patterns/scene";
import type { QuizOption } from "../quiz/distractors";
import type { ReviewResult } from "../../db/schema";
import type { WeekDay } from "./days";

export type PatternRole = "due" | "fresh" | "practice";
export type SentenceView = {
  sentenceId: string;
  position: number;
  frame: string;
  en: string;
  th: string;
  slots: string[];
  scene: Scene;
  audioSrc: string;
};
export type WordItem = {
  id: string;
  kind: "word";
  cardId: string;
  word: string;
  pos: string | null;
  meaning: string;
  example: string;
  options: QuizOption[];
  showIntro: boolean;
};
export type ModelItem = { id: string; kind: "model"; patternId: string; role: PatternRole; sentence: SentenceView };
export type BuildItem = {
  id: string;
  kind: "build";
  patternId: string;
  role: PatternRole;
  sentence: SentenceView;
  tiles: string[];
  answer: string[];
};
/** Ids: "w:<cardId>", "m:<sentenceId>", "b:<sentenceId>". */
export type RoundItem = WordItem | ModelItem | BuildItem;
export type RoundPlan = { version: 1; items: RoundItem[] };
export type RoundAttempt = { itemId: string; correct: boolean; at: string };
export type RoundProgress = { attempts: RoundAttempt[]; appliedPatterns: string[] };
export type RoundStep = { item: RoundItem; retry: boolean };
export type TodayRound = {
  day: string;
  plan: RoundPlan;
  attempts: RoundAttempt[];
  finished: boolean;
  streakBefore: number;
  totalBefore: number;
  /** The week of the round's own day, for the line on the finish screen. */
  week: WeekDay[];
};
export type AnswerInput = { day: string; itemId: string; attemptNo: number; correct: boolean };
export type AnswerResult = {
  status: "saved" | "ignored" | "expired";
  finished: boolean;
  streak?: number;
  total?: number;
};

export function attemptCount(attempts: readonly RoundAttempt[], itemId: string): number {
  return attempts.filter((a) => a.itemId === itemId).length;
}

/** An answer counts only as the next attempt of its item, so a resent answer is ignored. */
export function acceptAttempt(attempts: readonly RoundAttempt[], itemId: string, attemptNo: number): boolean {
  return attemptNo === attemptCount(attempts, itemId);
}

function lastIndexOfItem(attempts: readonly RoundAttempt[], itemId: string): number {
  for (let i = attempts.length - 1; i >= 0; i--) if (attempts[i].itemId === itemId) return i;
  return -1;
}

function latestCorrect(attempts: readonly RoundAttempt[], itemId: string): boolean {
  const last = lastIndexOfItem(attempts, itemId);
  return last >= 0 && attempts[last].correct;
}

/**
 * Words first, then the pattern items. Within a section, unanswered items in
 * plan order; once all are answered, the item whose latest answer is wrong and
 * has waited longest comes back, until every latest answer is right.
 */
export function nextStep(plan: RoundPlan, attempts: readonly RoundAttempt[]): RoundStep | null {
  const words = plan.items.filter((i) => i.kind === "word");
  const patternItems = plan.items.filter((i) => i.kind !== "word");
  for (const section of [words, patternItems]) {
    const fresh = section.find((i) => attemptCount(attempts, i.id) === 0);
    if (fresh) return { item: fresh, retry: false };
    let pick: { item: RoundItem; at: number } | null = null;
    for (const item of section) {
      const last = lastIndexOfItem(attempts, item.id);
      if (!attempts[last].correct && (!pick || last < pick.at)) pick = { item, at: last };
    }
    if (pick) return { item: pick.item, retry: true };
  }
  return null;
}

export function roundFinished(plan: RoundPlan, attempts: readonly RoundAttempt[]): boolean {
  return plan.items.every((i) => latestCorrect(attempts, i.id));
}

export function progressCounts(plan: RoundPlan, attempts: readonly RoundAttempt[]): { done: number; total: number } {
  return { done: plan.items.filter((i) => latestCorrect(attempts, i.id)).length, total: plan.items.length };
}

/** Items whose first answer was wrong, in plan order, whatever came after. */
export function missedItems(plan: RoundPlan, attempts: readonly RoundAttempt[]): RoundItem[] {
  return plan.items.filter((i) => attempts.find((a) => a.itemId === i.id)?.correct === false);
}

function itemsOfPattern(plan: RoundPlan, patternId: string): (ModelItem | BuildItem)[] {
  return plan.items.filter((i): i is ModelItem | BuildItem => i.kind !== "word" && i.patternId === patternId);
}

/** Every model and build item of the pattern has been answered at least once. */
export function patternItemsComplete(plan: RoundPlan, attempts: readonly RoundAttempt[], patternId: string): boolean {
  const items = itemsOfPattern(plan, patternId);
  return items.length > 0 && items.every((i) => attemptCount(attempts, i.id) > 0);
}

/** First answer of each answered build item of the pattern, in plan order. */
export function patternBuildResults(
  plan: RoundPlan,
  attempts: readonly RoundAttempt[],
  patternId: string
): { sentenceId: string; position: number; correct: boolean }[] {
  return itemsOfPattern(plan, patternId).flatMap((item) => {
    if (item.kind !== "build") return [];
    const first = attempts.find((a) => a.itemId === item.id);
    return first ? [{ sentenceId: item.sentence.sentenceId, position: item.sentence.position, correct: first.correct }] : [];
  });
}

export function wordResult(correct: boolean): ReviewResult {
  return correct ? "good" : "again";
}

/** Any build wrong on its first try makes the pattern "again". */
export function patternResult(builds: readonly { correct: boolean }[]): ReviewResult {
  return builds.every((b) => b.correct) ? "good" : "again";
}

/** The first sentence answered wrong comes first next time; otherwise the one after the last, wrapping after six. */
export function nextPositionAfterRound(builds: readonly { position: number; correct: boolean }[]): number {
  const wrong = builds.find((b) => !b.correct);
  if (wrong) return wrong.position;
  const last = builds.at(-1);
  return last ? (last.position % SENTENCES_PER_PATTERN) + 1 : 1;
}

/** A round started before midnight still takes answers the next day, then closes. */
export function isRoundDayOpen(roundDay: string, today: string): boolean {
  return roundDay === today || roundDay === formatDate(subDays(parseISO(today), 1));
}

/**
 * Whether saving an answer may call revalidatePath. In Next 16.2.9 any
 * revalidatePath in a server action re-renders the page the action came from,
 * and the round page creates today's round when there is none. Past midnight
 * that would build the new day's round while the previous one is still updating
 * the schedule, so answers to an earlier day's round never revalidate.
 */
export function answerMayRevalidate(roundDay: string, today: string): boolean {
  return roundDay === today;
}
