"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import {
  englishDailyRounds,
  patternReviewLogs,
  patternReviewStates,
  patternSentences,
  sentencePatterns,
  vocabCards,
  vocabReviewLogs,
  vocabReviewStates,
  vocabTestResults,
} from "@/db/schema";
import { getCurrentUserId } from "@/lib/currentUser";
import { formatDate, today } from "@/lib/dates";
import { sceneSchema } from "@/lib/patterns/scene";
import { seededRng } from "@/lib/quiz/distractors";
import { pickRoundWords, planPatterns, type TestStatus, type WordInfo } from "@/lib/round/compose";
import { streakSummary, weekOf } from "@/lib/round/days";
import { assemblePlan, candidateWordIds, type PlanCard, type PlanPattern, type PlanSentence } from "@/lib/round/plan";
import {
  acceptAttempt,
  answerMayRevalidate,
  isRoundDayOpen,
  nextPositionAfterRound,
  patternBuildResults,
  patternItemsComplete,
  patternResult,
  roundFinished,
  wordResult,
  type AnswerInput,
  type AnswerResult,
  type RoundPlan,
  type TodayRound,
} from "@/lib/round/progress";
import { loadCountedDays } from "@/lib/round/queries";
import { applyReview, newStateFields } from "@/lib/srs/adapter";
import { visibleCards } from "@/lib/srs/queries";

async function findRound(userId: string, day: string) {
  const [row] = await db
    .select()
    .from(englishDailyRounds)
    .where(and(eq(englishDailyRounds.userId, userId), eq(englishDailyRounds.day, day)))
    .limit(1);
  return row;
}

/** The day's plan from the user's schedule, or null when there are no patterns at all. */
async function composePlan(userId: string, day: string): Promise<RoundPlan | null> {
  const [states, patterns] = await Promise.all([
    db
      .select({
        patternId: patternReviewStates.patternId,
        box: patternReviewStates.box,
        dueDate: patternReviewStates.dueDate,
        lastReviewedOn: patternReviewStates.lastReviewedOn,
        nextPosition: patternReviewStates.nextPosition,
      })
      .from(patternReviewStates)
      .where(eq(patternReviewStates.userId, userId)),
    db
      .select({ id: sentencePatterns.id, frame: sentencePatterns.frame, sortOrder: sentencePatterns.sortOrder })
      .from(sentencePatterns),
  ]);

  const stateOf = new Map(states.map((s) => [s.patternId, s]));
  const frameOf = new Map(patterns.map((p) => [p.id, p.frame]));
  const dueIds = states
    .filter((s) => s.dueDate <= day && frameOf.has(s.patternId))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.box - b.box)
    .map((s) => s.patternId);
  const unstartedIds = patterns
    .filter((p) => !stateOf.has(p.id))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => p.id);
  const leastRecentIds = states
    .filter((s) => frameOf.has(s.patternId))
    .sort((a, b) => (a.lastReviewedOn ?? "").localeCompare(b.lastReviewedOn ?? "") || a.patternId.localeCompare(b.patternId))
    .map((s) => s.patternId);

  const chosen = planPatterns({ dueIds, unstartedIds, leastRecentIds });
  const planned: PlanPattern[] = [
    ...chosen.due.map((id) => ({ id, role: "due" as const })),
    ...chosen.fresh.map((id) => ({ id, role: "fresh" as const })),
    ...chosen.practice.map((id) => ({ id, role: "practice" as const })),
  ].map(({ id, role }) => ({
    patternId: id,
    frame: frameOf.get(id)!,
    role,
    nextPosition: stateOf.get(id)?.nextPosition ?? 1,
  }));
  if (planned.length === 0) return null;

  const [sentenceRows, cardRows, wordStates, testRows] = await Promise.all([
    db
      .select()
      .from(patternSentences)
      .where(
        inArray(
          patternSentences.patternId,
          planned.map((p) => p.patternId)
        )
      ),
    db
      .select({
        id: vocabCards.id,
        word: vocabCards.word,
        meaning: vocabCards.meaning,
        level: vocabCards.level,
        pos: vocabCards.pos,
        example: vocabCards.example,
        source: vocabCards.source,
        oxford: vocabCards.oxford,
      })
      .from(vocabCards)
      .where(visibleCards(userId)),
    db
      .select({ cardId: vocabReviewStates.cardId, dueDate: vocabReviewStates.dueDate })
      .from(vocabReviewStates)
      .where(eq(vocabReviewStates.userId, userId)),
    db
      .select({ cardId: vocabTestResults.cardId, lastResult: vocabTestResults.lastResult })
      .from(vocabTestResults)
      .where(eq(vocabTestResults.userId, userId)),
  ]);

  const sentences: PlanSentence[] = sentenceRows.map((s) => {
    const scene = sceneSchema.safeParse(s.scene);
    return {
      id: s.id,
      patternId: s.patternId,
      position: s.position,
      en: s.en,
      th: s.th,
      slots: s.slots,
      vocabCardIds: s.vocabCardIds,
      scene: scene.success ? scene.data : { background: "office", items: [] },
    };
  });
  const cards = new Map<string, PlanCard>(cardRows.map((c) => [c.id, c]));
  const wordInfo = new Map<string, WordInfo>(
    cardRows.map((c) => [c.id, { id: c.id, level: c.level, source: c.source, oxford: c.oxford }])
  );
  const tests = new Map<string, TestStatus>(
    testRows.map((r) => [r.cardId, r.lastResult === "correct" ? "known" : "unknown"])
  );

  const wordIds = pickRoundWords({
    candidateIds: candidateWordIds(planned, sentences),
    cards: wordInfo,
    dueDates: new Map(wordStates.map((s) => [s.cardId, s.dueDate])),
    tests,
    otherDueIds: wordStates
      .filter((s) => s.dueDate <= day)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.cardId.localeCompare(b.cardId))
      .map((s) => s.cardId),
    today: day,
  });

  const plan = assemblePlan({
    patterns: planned,
    sentences,
    wordIds,
    cards,
    reviewedCardIds: new Set(wordStates.map((s) => s.cardId)),
    rng: seededRng(`${userId}:${day}`),
  });
  return plan.items.length > 0 ? plan : null;
}

/**
 * Today's round, created the first time it is asked for and fixed for the rest
 * of the day. Two tabs opening it at once get the same row.
 */
export async function getTodayRound(): Promise<TodayRound | null> {
  const userId = getCurrentUserId();
  const day = formatDate(today());

  let row = await findRound(userId, day);
  if (!row) {
    const plan = await composePlan(userId, day);
    if (!plan) return null;
    await db
      .insert(englishDailyRounds)
      .values({ userId, day, plan, progress: { attempts: [], appliedPatterns: [] } })
      .onConflictDoNothing({ target: [englishDailyRounds.userId, englishDailyRounds.day] });
    row = await findRound(userId, day);
    if (!row) return null;
  }

  const days = await loadCountedDays(userId);
  const { streak, total } = streakSummary(days, today());
  return {
    day: row.day,
    plan: row.plan,
    attempts: row.progress.attempts,
    finished: row.finishedAt !== null,
    streakBefore: streak,
    totalBefore: total,
    week: weekOf(row.day, days),
  };
}

const answerSchema = z.object({
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  itemId: z.string().min(1).max(200),
  attemptNo: z.number().int().min(0),
  correct: z.boolean(),
});

/**
 * Saves one answer. An answer is taken only as its item's next attempt, so a
 * resent answer changes nothing. Scheduling uses first attempts only: a word
 * once, on its first answer; a pattern once, when all its items are answered.
 */
export async function answerRoundItem(input: AnswerInput): Promise<AnswerResult> {
  const parsed = answerSchema.safeParse(input);
  if (!parsed.success) return { status: "ignored", finished: false };
  const answer = parsed.data;
  const userId = getCurrentUserId();
  const todayStr = formatDate(today());
  if (!isRoundDayOpen(answer.day, todayStr)) return { status: "expired", finished: false };

  const outcome = await db.transaction(async (tx): Promise<AnswerResult> => {
    const [row] = await tx
      .select()
      .from(englishDailyRounds)
      .where(and(eq(englishDailyRounds.userId, userId), eq(englishDailyRounds.day, answer.day)))
      .for("update");
    if (!row) return { status: "expired", finished: false };
    if (row.finishedAt) return { status: "ignored", finished: true };

    const item = row.plan.items.find((i) => i.id === answer.itemId);
    const { attempts, appliedPatterns } = row.progress;
    if (!item || !acceptAttempt(attempts, item.id, answer.attemptNo)) return { status: "ignored", finished: false };

    const correct = item.kind === "model" ? true : answer.correct;
    const nextAttempts = [...attempts, { itemId: item.id, correct, at: new Date().toISOString() }];
    const applied = [...appliedPatterns];
    const firstAttempt = answer.attemptNo === 0;

    if (item.kind === "word" && firstAttempt) {
      const [card] = await tx
        .select({ id: vocabCards.id })
        .from(vocabCards)
        .where(and(visibleCards(userId), eq(vocabCards.id, item.cardId)))
        .limit(1);
      // A word deleted since the round was made keeps its answer but no schedule.
      if (card) {
        const [existing] = await tx
          .select()
          .from(vocabReviewStates)
          .where(and(eq(vocabReviewStates.userId, userId), eq(vocabReviewStates.cardId, item.cardId)))
          .limit(1);
        const base = existing ?? newStateFields(item.cardId);
        const result = wordResult(correct);
        const next = applyReview(base, result);
        await tx
          .insert(vocabReviewStates)
          .values({ userId, cardId: item.cardId, introducedOn: base.introducedOn, ...next })
          .onConflictDoUpdate({ target: [vocabReviewStates.userId, vocabReviewStates.cardId], set: next });
        await tx
          .insert(vocabReviewLogs)
          .values({ userId, cardId: item.cardId, result, boxAfter: next.box, occurredOn: todayStr });
      }
    }

    if (
      item.kind !== "word" &&
      firstAttempt &&
      !applied.includes(item.patternId) &&
      patternItemsComplete(row.plan, nextAttempts, item.patternId)
    ) {
      const builds = patternBuildResults(row.plan, nextAttempts, item.patternId);
      const [existing] = await tx
        .select()
        .from(patternReviewStates)
        .where(and(eq(patternReviewStates.userId, userId), eq(patternReviewStates.patternId, item.patternId)))
        .limit(1);

      let boxAfter: number;
      if (item.role === "practice") {
        // Practice keeps a day from being empty; it does not move the schedule.
        boxAfter = existing?.box ?? 1;
      } else {
        const base = existing ?? { ...newStateFields(item.patternId), nextPosition: 1 };
        // The adapter speaks in cards; a pattern is scheduled exactly like one.
        const reviewed = applyReview({ ...base, cardId: item.patternId }, patternResult(builds));
        const next = { ...reviewed, nextPosition: nextPositionAfterRound(builds) };
        await tx
          .insert(patternReviewStates)
          .values({ userId, patternId: item.patternId, introducedOn: base.introducedOn, ...next })
          .onConflictDoUpdate({ target: [patternReviewStates.userId, patternReviewStates.patternId], set: next });
        boxAfter = next.box;
      }
      if (builds.length > 0) {
        await tx.insert(patternReviewLogs).values(
          builds.map((b) => ({
            userId,
            patternId: item.patternId,
            sentenceId: b.sentenceId,
            result: patternResult([b]),
            boxAfter,
            occurredOn: todayStr,
          }))
        );
      }
      applied.push(item.patternId);
    }

    const finished = roundFinished(row.plan, nextAttempts);
    await tx
      .update(englishDailyRounds)
      .set({
        progress: { attempts: nextAttempts, appliedPatterns: applied },
        ...(finished ? { finishedAt: new Date() } : {}),
      })
      .where(eq(englishDailyRounds.id, row.id));
    return { status: "saved", finished };
  });

  // revalidatePath also re-renders this page (Next 16.2.9 does not match the
  // path), which reloads today's round; RoundSession keeps the round it mounted
  // with, so the player sees no change. See answerMayRevalidate for past midnight.
  if (outcome.status === "saved" && answerMayRevalidate(answer.day, todayStr)) revalidatePath("/english");
  if (!outcome.finished) return outcome;
  const { streak, total } = streakSummary(await loadCountedDays(userId), today());
  return { ...outcome, streak, total };
}
