"use server";

import { db } from "@/db";
import {
  vocabCards,
  vocabReviewStates,
  vocabReviewLogs,
  englishPracticeLogs,
  sentencePatterns,
  patternSentences,
  patternReviewStates,
  patternReviewLogs,
  type VocabLevel,
  type VocabSource,
  type ReviewResult,
  type EnglishPhase,
} from "@/db/schema";
import { getCurrentUserId } from "@/lib/currentUser";
import { eq, and, isNull, lte, asc, inArray, ilike, count, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { today, formatDate } from "@/lib/dates";
import { subDays } from "date-fns";
import { visibleCards } from "@/lib/srs/queries";
import { newStateFields, applyReview } from "@/lib/srs/adapter";
import { SESSION_LIMIT, MASTERED_BOX, BROWSE_PAGE_SIZE } from "@/lib/srs/config";
import { computeStreak } from "@/lib/streak";
import { newPatternLimit, nextPosition } from "@/lib/patterns/session";
import { sceneSchema, type Scene } from "@/lib/patterns/scene";
import { roadmapPhases } from "./roadmap-data";

// ---- types (erased at compile time — a "use server" file may export types) ----

export type PatternCard = {
  patternId: string;
  sentenceId: string;
  frame: string;
  en: string;
  th: string;
  slots: string[];
  vocab: { word: string; meaning: string }[];
  scene: Scene;
  audioSrc: string;
  isIntro: boolean;
};

export type ProgressSummary = {
  total: number;
  mastered: number;
  learning: number;
  notStarted: number;
  due: number;
};

export type BrowseRow = {
  id: string;
  word: string;
  meaning: string;
  example: string;
  level: VocabLevel;
  pos: string | null;
  source: VocabSource;
};

export type BrowseFilters = {
  level?: VocabLevel;
  source?: VocabSource;
  q?: string;
  page?: number;
};

// ---- reads ----

export async function getEnglishOverview() {
  const userId = getCurrentUserId();
  const todayStr = formatDate(today());
  const historyFloor = formatDate(subDays(today(), 400));

  // Progress is counted in sentence patterns, the thing that is reviewed daily.
  const [totalRow] = await db.select({ n: count() }).from(sentencePatterns);

  const stateCounts = await db
    .select({ box: patternReviewStates.box, n: count() })
    .from(patternReviewStates)
    .where(eq(patternReviewStates.userId, userId))
    .groupBy(patternReviewStates.box);

  let started = 0;
  let mastered = 0;
  for (const row of stateCounts) {
    started += row.n;
    if (row.box === MASTERED_BOX) mastered += row.n;
  }
  const learning = started - mastered;
  const notStarted = totalRow.n - started;

  const [dueRow] = await db
    .select({ n: count() })
    .from(patternReviewStates)
    .where(and(eq(patternReviewStates.userId, userId), lte(patternReviewStates.dueDate, todayStr)));

  const [introducedRow] = await db
    .select({ n: count() })
    .from(patternReviewStates)
    .where(and(eq(patternReviewStates.userId, userId), eq(patternReviewStates.introducedOn, todayStr)));

  // What the review page would serve: due patterns plus today's new ones.
  const due = dueRow.n + Math.min(newPatternLimit(dueRow.n, introducedRow.n, SESSION_LIMIT), notStarted);

  const reviewDays = await db
    .selectDistinct({ d: vocabReviewLogs.occurredOn })
    .from(vocabReviewLogs)
    .where(and(eq(vocabReviewLogs.userId, userId), sql`${vocabReviewLogs.occurredOn} >= ${historyFloor}`));

  const practiceDays = await db
    .selectDistinct({ d: englishPracticeLogs.occurredOn })
    .from(englishPracticeLogs)
    .where(
      and(eq(englishPracticeLogs.userId, userId), sql`${englishPracticeLogs.occurredOn} >= ${historyFloor}`)
    );

  const patternDays = await db
    .selectDistinct({ d: patternReviewLogs.occurredOn })
    .from(patternReviewLogs)
    .where(and(eq(patternReviewLogs.userId, userId), sql`${patternReviewLogs.occurredOn} >= ${historyFloor}`));

  // Word-card history from before sentence patterns still counts.
  const allDays = new Set([...reviewDays, ...patternDays, ...practiceDays].map((r) => r.d));
  const streak = computeStreak(allDays, today());

  const phaseStreaks: Record<string, number> = {};
  for (const phase of roadmapPhases) {
    const days = await db
      .selectDistinct({ d: englishPracticeLogs.occurredOn })
      .from(englishPracticeLogs)
      .where(
        and(
          eq(englishPracticeLogs.userId, userId),
          eq(englishPracticeLogs.phase, phase.key),
          sql`${englishPracticeLogs.occurredOn} >= ${historyFloor}`
        )
      );
    phaseStreaks[phase.key] = computeStreak(
      days.map((d) => d.d),
      today()
    );
  }

  const checkedRows = await db
    .select({ phase: englishPracticeLogs.phase, itemKey: englishPracticeLogs.itemKey })
    .from(englishPracticeLogs)
    .where(and(eq(englishPracticeLogs.userId, userId), eq(englishPracticeLogs.occurredOn, todayStr)));
  const checkedToday = checkedRows.map((r) => `${r.phase}.${r.itemKey}`);

  // Last 30 days of review activity, zero-filled so the chart never has gaps.
  const activityStart = formatDate(subDays(today(), 29));
  const activityRows = await db
    .select({ day: vocabReviewLogs.occurredOn, n: count() })
    .from(vocabReviewLogs)
    .where(and(eq(vocabReviewLogs.userId, userId), sql`${vocabReviewLogs.occurredOn} >= ${activityStart}`))
    .groupBy(vocabReviewLogs.occurredOn);
  const patternActivityRows = await db
    .select({ day: patternReviewLogs.occurredOn, n: count() })
    .from(patternReviewLogs)
    .where(and(eq(patternReviewLogs.userId, userId), sql`${patternReviewLogs.occurredOn} >= ${activityStart}`))
    .groupBy(patternReviewLogs.occurredOn);
  const activityByDay = new Map<string, number>();
  for (const r of [...activityRows, ...patternActivityRows]) {
    activityByDay.set(r.day, (activityByDay.get(r.day) ?? 0) + r.n);
  }
  const activity: { day: string; reviewed: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const day = formatDate(subDays(today(), i));
    activity.push({ day, reviewed: activityByDay.get(day) ?? 0 });
  }

  const progress: ProgressSummary = {
    total: totalRow.n,
    mastered,
    learning,
    notStarted,
    due,
  };

  return { progress, streak, phaseStreaks, checkedToday, activity, todayStr };
}

export async function getPatternQueue(): Promise<{
  cards: PatternCard[];
  dueTotal: number;
  patternTotal: number;
}> {
  const userId = getCurrentUserId();
  const todayStr = formatDate(today());
  const dueFilter = and(eq(patternReviewStates.userId, userId), lte(patternReviewStates.dueDate, todayStr));

  const [[patternTotalRow], [dueTotalRow], [introducedRow], dueRows] = await Promise.all([
    db.select({ n: count() }).from(sentencePatterns),
    db.select({ n: count() }).from(patternReviewStates).where(dueFilter),
    db
      .select({ n: count() })
      .from(patternReviewStates)
      .where(and(eq(patternReviewStates.userId, userId), eq(patternReviewStates.introducedOn, todayStr))),
    db
      .select({
        patternId: sentencePatterns.id,
        frame: sentencePatterns.frame,
        position: patternReviewStates.nextPosition,
      })
      .from(patternReviewStates)
      .innerJoin(sentencePatterns, eq(patternReviewStates.patternId, sentencePatterns.id))
      .where(dueFilter)
      .orderBy(asc(patternReviewStates.dueDate), asc(patternReviewStates.box))
      .limit(SESSION_LIMIT),
  ]);

  const newLimit = newPatternLimit(dueRows.length, introducedRow.n, SESSION_LIMIT);
  const newRows =
    newLimit > 0
      ? await db
          .select({ patternId: sentencePatterns.id, frame: sentencePatterns.frame })
          .from(sentencePatterns)
          .leftJoin(
            patternReviewStates,
            and(
              eq(patternReviewStates.patternId, sentencePatterns.id),
              eq(patternReviewStates.userId, userId)
            )
          )
          .where(isNull(patternReviewStates.id))
          .orderBy(asc(sentencePatterns.sortOrder))
          .limit(newLimit)
      : [];

  const queue = [
    ...dueRows.map((r) => ({ ...r, isIntro: false })),
    ...newRows.map((r) => ({ ...r, position: 1, isIntro: true })),
  ];
  const totals = { dueTotal: dueTotalRow.n, patternTotal: patternTotalRow.n };
  if (queue.length === 0) return { cards: [], ...totals };

  const sentences = await db
    .select()
    .from(patternSentences)
    .where(
      inArray(
        patternSentences.patternId,
        queue.map((q) => q.patternId)
      )
    );
  const picked = queue.flatMap((q) => {
    const sentence = sentences.find((s) => s.patternId === q.patternId && s.position === q.position);
    return sentence ? [{ ...q, sentence }] : [];
  });

  // A word may have been deleted since the content was written; it is skipped.
  const wordIds = [...new Set(picked.flatMap((p) => p.sentence.vocabCardIds))];
  const words =
    wordIds.length > 0
      ? await db
          .select({ id: vocabCards.id, word: vocabCards.word, meaning: vocabCards.meaning })
          .from(vocabCards)
          .where(and(visibleCards(userId), inArray(vocabCards.id, wordIds)))
      : [];
  const wordById = new Map(words.map((w) => [w.id, w]));

  const cards = picked.map(({ patternId, frame, isIntro, sentence }): PatternCard => {
    const scene = sceneSchema.safeParse(sentence.scene);
    return {
      patternId,
      sentenceId: sentence.id,
      frame,
      en: sentence.en,
      th: sentence.th,
      slots: sentence.slots,
      vocab: sentence.vocabCardIds.flatMap((id) => {
        const w = wordById.get(id);
        return w ? [{ word: w.word, meaning: w.meaning }] : [];
      }),
      scene: scene.success ? scene.data : { background: "office", items: [] },
      audioSrc: `/audio/patterns/${sentence.id}.mp3`,
      isIntro,
    };
  });

  return { cards, ...totals };
}

export async function getVocabList(
  filters: BrowseFilters
): Promise<{ rows: BrowseRow[]; total: number; page: number; pageSize: number }> {
  const userId = getCurrentUserId();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = BROWSE_PAGE_SIZE;

  const conditions = [visibleCards(userId)];
  if (filters.level) conditions.push(eq(vocabCards.level, filters.level));
  if (filters.source) conditions.push(eq(vocabCards.source, filters.source));
  if (filters.q) conditions.push(ilike(vocabCards.word, `%${filters.q}%`));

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
      })
      .from(vocabCards)
      .where(and(...conditions))
      .orderBy(asc(vocabCards.level), asc(vocabCards.word))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ n: count() })
      .from(vocabCards)
      .where(and(...conditions)),
  ]);

  return { rows, total: matchRow.n, page, pageSize };
}

// ---- mutations ----

export async function submitPatternReview(
  patternId: string,
  sentenceId: string,
  result: ReviewResult
): Promise<void> {
  const userId = getCurrentUserId();

  const [existing] = await db
    .select()
    .from(patternReviewStates)
    .where(and(eq(patternReviewStates.userId, userId), eq(patternReviewStates.patternId, patternId)))
    .limit(1);

  const base = existing ?? { ...newStateFields(patternId), nextPosition: 1 };
  // The adapter speaks in cards; a pattern is scheduled exactly like one.
  const applied = applyReview({ ...base, cardId: patternId }, result);
  const next = { ...applied, nextPosition: nextPosition(base.nextPosition, result, !existing) };

  await db
    .insert(patternReviewStates)
    .values({ userId, patternId, introducedOn: base.introducedOn, ...next })
    .onConflictDoUpdate({
      target: [patternReviewStates.userId, patternReviewStates.patternId],
      set: next,
    });

  await db.insert(patternReviewLogs).values({
    userId,
    patternId,
    sentenceId,
    result,
    boxAfter: next.box,
    occurredOn: formatDate(today()),
  });

  revalidatePath("/english");
  // Deliberately NOT revalidating /english/review — that would refetch the
  // queue mid-session and shift cards out from under the user's thumb.
}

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

  await db.delete(vocabReviewLogs).where(eq(vocabReviewLogs.cardId, cardId));
  await db.delete(vocabReviewStates).where(eq(vocabReviewStates.cardId, cardId));
  await db
    .delete(vocabCards)
    .where(and(eq(vocabCards.id, cardId), eq(vocabCards.userId, userId), eq(vocabCards.source, "user")));

  revalidatePath("/english/vocab");
  revalidatePath("/english");
}
