"use server";

import { db } from "@/db";
import {
  vocabCards,
  vocabReviewStates,
  vocabReviewLogs,
  englishPracticeLogs,
  sentencePatterns,
  patternReviewStates,
  vocabTestResults,
  type VocabLevel,
  type VocabSource,
  type EnglishPhase,
} from "@/db/schema";
import { getCurrentUserId } from "@/lib/currentUser";
import { eq, and, isNull, asc, gte, inArray, ilike, count } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { today, formatDate } from "@/lib/dates";
import { subDays } from "date-fns";
import { visibleCards } from "@/lib/srs/queries";
import { MASTERED_BOX, BROWSE_PAGE_SIZE } from "@/lib/srs/config";
import { computeStreak } from "@/lib/streak";
import type { DayActivity } from "@/lib/round/day-activity";
import { monthGrid, monthParam, parseDayParam, parseMonthParam, streakSummary } from "@/lib/round/days";
import { loadActiveDays, loadCountedDays, loadDayActivity, loadEnglishToday, loadRoundStatus } from "@/lib/round/queries";
import { parseWordStatus, wordStatus, type TestSummary, type WordStatus } from "@/lib/vocab-test/logic";
import { loadTestSummary } from "@/lib/vocab-test/queries";
import { roadmapPhases } from "./roadmap-data";

// ---- types (erased at compile time — a "use server" file may export types) ----

export type ProgressSummary = {
  total: number;
  mastered: number;
  learning: number;
  notStarted: number;
};

export type BrowseRow = {
  id: string;
  word: string;
  meaning: string;
  example: string;
  level: VocabLevel;
  pos: string | null;
  source: VocabSource;
  testStatus: WordStatus;
};

export type BrowseFilters = {
  level?: VocabLevel;
  source?: VocabSource;
  test?: WordStatus;
  q?: string;
  page?: number;
};

// ---- reads ----

export type OverviewCalendar = {
  year: number;
  monthIndex: number;
  weeks: (string | null)[][];
  /** Counted days in the shown month and the day on either side of it, which the line runs on to. */
  studied: string[];
  /** Days in the shown month with some practice that doesn't count (an unfinished round, a test only). */
  active: string[];
  /** The day shown under the calendar. */
  selected: string;
  todayStr: string;
  isCurrentMonth: boolean;
};

export async function getEnglishOverview(
  month?: string,
  dayParam?: string
): Promise<{
  progress: ProgressSummary;
  streak: number;
  totalDays: number;
  todayStatus: "none" | "started" | "finished";
  calendar: OverviewCalendar;
  day: DayActivity;
  vocabTest: TestSummary;
  phaseStreaks: Record<string, number>;
  checkedToday: string[];
}> {
  const userId = getCurrentUserId();
  const now = today();
  const todayStr = formatDate(now);
  const historyFloor = formatDate(subDays(now, 400));

  // A server action is reachable by direct POST, so the params may not be strings.
  const selected = parseDayParam(typeof dayParam === "string" ? dayParam : undefined, todayStr);
  // With a day but no month, show the day's month.
  const { year, monthIndex } =
    typeof month === "string"
      ? parseMonthParam(month, now)
      : { year: Number(selected.slice(0, 4)), monthIndex: Number(selected.slice(5, 7)) - 1 };
  const monthPrefix = `${monthParam(year, monthIndex)}-`;
  const monthEnd = formatDate(new Date(year, monthIndex + 1, 0));
  const dayBefore = formatDate(new Date(year, monthIndex, 0));
  const dayAfter = formatDate(new Date(year, monthIndex + 1, 1));

  // Progress is counted in sentence patterns, the thing the daily round practises.
  const [[totalRow], stateCounts, days, todayStatus, vocabTest, day, activeDays, phaseDays, checkedRows] = await Promise.all([
    db.select({ n: count() }).from(sentencePatterns),
    db
      .select({ box: patternReviewStates.box, n: count() })
      .from(patternReviewStates)
      .where(eq(patternReviewStates.userId, userId))
      .groupBy(patternReviewStates.box),
    loadCountedDays(userId),
    loadRoundStatus(userId, todayStr),
    loadTestSummary(userId, todayStr),
    loadDayActivity(userId, selected),
    loadActiveDays(userId, `${monthPrefix}01`, monthEnd),
    db
      .selectDistinct({ phase: englishPracticeLogs.phase, day: englishPracticeLogs.occurredOn })
      .from(englishPracticeLogs)
      .where(and(eq(englishPracticeLogs.userId, userId), gte(englishPracticeLogs.occurredOn, historyFloor))),
    db
      .select({ phase: englishPracticeLogs.phase, itemKey: englishPracticeLogs.itemKey })
      .from(englishPracticeLogs)
      .where(and(eq(englishPracticeLogs.userId, userId), eq(englishPracticeLogs.occurredOn, todayStr))),
  ]);

  let started = 0;
  let mastered = 0;
  for (const row of stateCounts) {
    started += row.n;
    if (row.box === MASTERED_BOX) mastered += row.n;
  }
  const progress: ProgressSummary = {
    total: totalRow.n,
    mastered,
    learning: started - mastered,
    notStarted: totalRow.n - started,
  };

  const { streak, total: totalDays } = streakSummary(days, now);

  const calendar: OverviewCalendar = {
    year,
    monthIndex,
    weeks: monthGrid(year, monthIndex),
    studied: [...days].filter((d) => d >= dayBefore && d <= dayAfter).sort(),
    active: [...activeDays].filter((d) => !days.has(d)).sort(),
    selected,
    todayStr,
    isCurrentMonth: year === now.getFullYear() && monthIndex === now.getMonth(),
  };

  const phaseStreaks: Record<string, number> = {};
  for (const phase of roadmapPhases) {
    phaseStreaks[phase.key] = computeStreak(
      phaseDays.filter((d) => d.phase === phase.key).map((d) => d.day),
      now
    );
  }
  const checkedToday = checkedRows.map((r) => `${r.phase}.${r.itemKey}`);

  return { progress, streak, totalDays, todayStatus, calendar, day, vocabTest, phaseStreaks, checkedToday };
}

/** The streak, today's round and this week, for the dashboard. */
export async function getEnglishToday() {
  return loadEnglishToday(getCurrentUserId(), today());
}

export async function getVocabList(
  filters: BrowseFilters
): Promise<{ rows: BrowseRow[]; total: number; page: number; pageSize: number }> {
  const userId = getCurrentUserId();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = BROWSE_PAGE_SIZE;

  // Callable by a direct POST, so the status is checked again here.
  const test = parseWordStatus(filters.test);

  const conditions = [visibleCards(userId)];
  if (filters.level) conditions.push(eq(vocabCards.level, filters.level));
  if (filters.source) conditions.push(eq(vocabCards.source, filters.source));
  if (filters.q) conditions.push(ilike(vocabCards.word, `%${filters.q}%`));
  if (test === "known") conditions.push(eq(vocabTestResults.lastResult, "correct"));
  if (test === "unknown") conditions.push(inArray(vocabTestResults.lastResult, ["wrong", "dont_know"]));
  if (test === "untested") conditions.push(isNull(vocabTestResults.id));

  // This user's latest test answer for the card, if any (at most one row per user and card).
  const testResult = and(eq(vocabTestResults.cardId, vocabCards.id), eq(vocabTestResults.userId, userId));

  const [rows, [matchRow]] = await Promise.all([
    db
      .select({
        id: vocabCards.id,
        word: vocabCards.word,
        meaning: vocabCards.meaning,
        example: vocabCards.example,
        level: vocabCards.level,
        pos: vocabCards.pos,
        source: vocabCards.source,
        lastResult: vocabTestResults.lastResult,
      })
      .from(vocabCards)
      .leftJoin(vocabTestResults, testResult)
      .where(and(...conditions))
      .orderBy(asc(vocabCards.level), asc(vocabCards.word))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ n: count() })
      .from(vocabCards)
      .leftJoin(vocabTestResults, testResult)
      .where(and(...conditions)),
  ]);

  return {
    rows: rows.map(({ lastResult, ...row }) => ({ ...row, testStatus: wordStatus(lastResult ?? undefined) })),
    total: matchRow.n,
    page,
    pageSize,
  };
}

// ---- mutations ----

export async function togglePracticeItem(
  phase: EnglishPhase,
  itemKey: string,
  checked: boolean
): Promise<void> {
  const phaseConfig = roadmapPhases.find((p) => p.key === phase);
  const itemConfig = phaseConfig?.items.find((i) => i.key === itemKey);
  if (!itemConfig) return;

  const userId = getCurrentUserId();
  const todayStr = formatDate(today());

  await db
    .delete(englishPracticeLogs)
    .where(
      and(
        eq(englishPracticeLogs.userId, userId),
        eq(englishPracticeLogs.phase, phase),
        eq(englishPracticeLogs.itemKey, itemKey),
        eq(englishPracticeLogs.occurredOn, todayStr)
      )
    );

  if (checked) {
    await db.insert(englishPracticeLogs).values({ userId, phase, itemKey, occurredOn: todayStr });
  }

  revalidatePath("/english");
}

export async function addUserWord(
  formData: FormData
): Promise<{ ok: true; id: string } | { ok: false; reason: "duplicate" | "invalid" }> {
  const userId = getCurrentUserId();

  const word = ((formData.get("word") as string) || "").trim();
  const meaning = ((formData.get("meaning") as string) || "").trim();
  const example = ((formData.get("example") as string) || "").trim();
  const level = formData.get("level") as VocabLevel;
  const pos = ((formData.get("pos") as string) || "").trim() || null;

  const validLevels: VocabLevel[] = ["A1", "A2", "B1", "B2"];
  if (!word || !meaning || !example || !validLevels.includes(level)) {
    return { ok: false, reason: "invalid" };
  }

  const [dup] = await db
    .select({ id: vocabCards.id })
    .from(vocabCards)
    .where(and(visibleCards(userId), ilike(vocabCards.word, word)))
    .limit(1);
  if (dup) {
    return { ok: false, reason: "duplicate" };
  }

  const id = crypto.randomUUID();
  await db.insert(vocabCards).values({ id, userId, word, meaning, example, level, pos, source: "user" });

  revalidatePath("/english/vocab");
  revalidatePath("/english");

  return { ok: true, id };
}

export async function deleteUserWord(cardId: string): Promise<void> {
  const userId = getCurrentUserId();

  // Only a word this user added; a shared catalog word keeps its history.
  const [own] = await db
    .select({ id: vocabCards.id })
    .from(vocabCards)
    .where(and(eq(vocabCards.id, cardId), eq(vocabCards.userId, userId), eq(vocabCards.source, "user")))
    .limit(1);
  if (!own) return;

  await db.delete(vocabTestResults).where(eq(vocabTestResults.cardId, cardId));
  await db.delete(vocabReviewLogs).where(eq(vocabReviewLogs.cardId, cardId));
  await db.delete(vocabReviewStates).where(eq(vocabReviewStates.cardId, cardId));
  await db
    .delete(vocabCards)
    .where(and(eq(vocabCards.id, cardId), eq(vocabCards.userId, userId), eq(vocabCards.source, "user")));

  revalidatePath("/english/vocab");
  revalidatePath("/english");
}
