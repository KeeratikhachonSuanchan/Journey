// Reads shared by /english and /english/review. Server-only, but not a
// "use server" file: these are plain functions, never callable from the client.
import { and, asc, eq, gte, lte, or, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { db } from "@/db";
import {
  englishDailyRounds,
  englishPracticeLogs,
  patternReviewLogs,
  patternSentences,
  vocabCards,
  vocabReviewLogs,
  vocabTestResults,
} from "@/db/schema";
import { dayActivity, type DayActivity } from "./day-activity";
import { countedDays, streakSummary, weekOf, type WeekDay } from "./days";
import { formatDate } from "../dates";

/** Every day that counts as studied: old activity before the first round, then finished rounds. */
export async function loadCountedDays(userId: string): Promise<Set<string>> {
  const [vocab, patterns, practice, rounds] = await Promise.all([
    db.selectDistinct({ d: vocabReviewLogs.occurredOn }).from(vocabReviewLogs).where(eq(vocabReviewLogs.userId, userId)),
    db
      .selectDistinct({ d: patternReviewLogs.occurredOn })
      .from(patternReviewLogs)
      .where(eq(patternReviewLogs.userId, userId)),
    db
      .selectDistinct({ d: englishPracticeLogs.occurredOn })
      .from(englishPracticeLogs)
      .where(eq(englishPracticeLogs.userId, userId)),
    db
      .select({ day: englishDailyRounds.day, finishedAt: englishDailyRounds.finishedAt })
      .from(englishDailyRounds)
      .where(eq(englishDailyRounds.userId, userId)),
  ]);

  const firstRoundDay = rounds.reduce<string | null>((first, r) => (first === null || r.day < first ? r.day : first), null);
  return countedDays({
    legacyDays: [...vocab, ...patterns, ...practice].map((r) => r.d),
    finishedRoundDays: rounds.filter((r) => r.finishedAt !== null).map((r) => r.day),
    firstRoundDay,
  });
}

/** Everything practised on one day, for the day view under the calendar. */
export async function loadDayActivity(userId: string, day: string): Promise<DayActivity> {
  const [rounds, wordLogs, sentenceLogs, testRows, roadmap] = await Promise.all([
    db
      .select({ plan: englishDailyRounds.plan, progress: englishDailyRounds.progress, finishedAt: englishDailyRounds.finishedAt })
      .from(englishDailyRounds)
      .where(and(eq(englishDailyRounds.userId, userId), eq(englishDailyRounds.day, day)))
      .limit(1),
    db
      .select({
        cardId: vocabReviewLogs.cardId,
        word: vocabCards.word,
        meaning: vocabCards.meaning,
        pos: vocabCards.pos,
        example: vocabCards.example,
        result: vocabReviewLogs.result,
      })
      .from(vocabReviewLogs)
      .innerJoin(vocabCards, eq(vocabCards.id, vocabReviewLogs.cardId))
      .where(and(eq(vocabReviewLogs.userId, userId), eq(vocabReviewLogs.occurredOn, day)))
      .orderBy(asc(vocabReviewLogs.createdAt)),
    db
      .select({
        sentenceId: patternReviewLogs.sentenceId,
        en: patternSentences.en,
        th: patternSentences.th,
        result: patternReviewLogs.result,
      })
      .from(patternReviewLogs)
      .innerJoin(patternSentences, eq(patternSentences.id, patternReviewLogs.sentenceId))
      .where(and(eq(patternReviewLogs.userId, userId), eq(patternReviewLogs.occurredOn, day)))
      .orderBy(asc(patternReviewLogs.createdAt)),
    db
      .select({
        cardId: vocabTestResults.cardId,
        word: vocabCards.word,
        meaning: vocabCards.meaning,
        firstOn: vocabTestResults.firstOn,
        firstResult: vocabTestResults.firstResult,
        lastOn: vocabTestResults.lastOn,
        lastResult: vocabTestResults.lastResult,
      })
      .from(vocabTestResults)
      .innerJoin(vocabCards, eq(vocabCards.id, vocabTestResults.cardId))
      .where(
        and(eq(vocabTestResults.userId, userId), or(eq(vocabTestResults.firstOn, day), eq(vocabTestResults.lastOn, day)))
      ),
    db
      .select({ phase: englishPracticeLogs.phase, itemKey: englishPracticeLogs.itemKey })
      .from(englishPracticeLogs)
      .where(and(eq(englishPracticeLogs.userId, userId), eq(englishPracticeLogs.occurredOn, day)))
      .orderBy(asc(englishPracticeLogs.createdAt)),
  ]);
  const [round] = rounds;
  return dayActivity({
    day,
    round: round ? { plan: round.plan, progress: round.progress, finished: round.finishedAt !== null } : null,
    wordLogs,
    sentenceLogs,
    testRows,
    roadmap,
  });
}

/** Days in [from, to] with any practice, finished or not: the calendar marks them lightly. */
export async function loadActiveDays(userId: string, from: string, to: string): Promise<Set<string>> {
  const within = (column: AnyPgColumn) => and(gte(column, from), lte(column, to));
  const results = await Promise.all([
    db
      .selectDistinct({ d: englishDailyRounds.day })
      .from(englishDailyRounds)
      .where(
        and(
          eq(englishDailyRounds.userId, userId),
          within(englishDailyRounds.day),
          // An opened round with no answer yet is not practice.
          sql`jsonb_array_length(${englishDailyRounds.progress} -> 'attempts') > 0`
        )
      ),
    db
      .selectDistinct({ d: vocabTestResults.firstOn })
      .from(vocabTestResults)
      .where(and(eq(vocabTestResults.userId, userId), within(vocabTestResults.firstOn))),
    db
      .selectDistinct({ d: vocabTestResults.lastOn })
      .from(vocabTestResults)
      .where(and(eq(vocabTestResults.userId, userId), within(vocabTestResults.lastOn))),
    db
      .selectDistinct({ d: vocabReviewLogs.occurredOn })
      .from(vocabReviewLogs)
      .where(and(eq(vocabReviewLogs.userId, userId), within(vocabReviewLogs.occurredOn))),
    db
      .selectDistinct({ d: patternReviewLogs.occurredOn })
      .from(patternReviewLogs)
      .where(and(eq(patternReviewLogs.userId, userId), within(patternReviewLogs.occurredOn))),
    db
      .selectDistinct({ d: englishPracticeLogs.occurredOn })
      .from(englishPracticeLogs)
      .where(and(eq(englishPracticeLogs.userId, userId), within(englishPracticeLogs.occurredOn))),
  ]);
  return new Set(results.flat().map((r) => r.d));
}

export async function loadRoundStatus(userId: string, day: string): Promise<"none" | "started" | "finished"> {
  const [row] = await db
    .select({ finishedAt: englishDailyRounds.finishedAt })
    .from(englishDailyRounds)
    .where(and(eq(englishDailyRounds.userId, userId), eq(englishDailyRounds.day, day)))
    .limit(1);
  if (!row) return "none";
  return row.finishedAt ? "finished" : "started";
}

/** What the dashboard shows of English. `now` comes from today() in src/lib/dates.ts. */
export async function loadEnglishToday(
  userId: string,
  now: Date
): Promise<{
  streak: number;
  totalDays: number;
  status: "none" | "started" | "finished";
  week: WeekDay[];
  todayStr: string;
}> {
  const todayStr = formatDate(now);
  const [days, status] = await Promise.all([loadCountedDays(userId), loadRoundStatus(userId, todayStr)]);
  const { streak, total } = streakSummary(days, now);
  return { streak, totalDays: total, status, week: weekOf(todayStr, days), todayStr };
}
