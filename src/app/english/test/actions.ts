"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { vocabCards, vocabTestResults } from "@/db/schema";
import { getCurrentUserId } from "@/lib/currentUser";
import { formatDate, today } from "@/lib/dates";
import { buildOptions } from "@/lib/quiz/distractors";
import { visibleCards } from "@/lib/srs/queries";
import {
  outcomeOf,
  pickTestSet,
  retestEligible,
  TEST_SET_SIZE,
  type TestAnswerInput,
  type TestAnswerResult,
  type TestQuestion,
  type TestSummary,
} from "@/lib/vocab-test/logic";
import { loadTestRows, loadTestSummary } from "@/lib/vocab-test/queries";

export async function getTestSummary(): Promise<TestSummary> {
  return loadTestSummary(getCurrentUserId(), formatDate(today()));
}

/**
 * Up to 50 questions: "new" draws from words never tested, "retest" from words
 * not known at their latest answer, tested at least seven days ago. Oxford 3000
 * words come first and other words fill the rest; levels mix at random. The
 * distractors come from the whole visible list.
 */
export async function startTestSet(mode: "new" | "retest"): Promise<TestQuestion[]> {
  if (mode !== "new" && mode !== "retest") return [];
  const userId = getCurrentUserId();
  const [cards, rows] = await Promise.all([
    db
      .select({
        id: vocabCards.id,
        word: vocabCards.word,
        meaning: vocabCards.meaning,
        example: vocabCards.example,
        level: vocabCards.level,
        pos: vocabCards.pos,
        oxford: vocabCards.oxford,
      })
      .from(vocabCards)
      .where(visibleCards(userId)),
    loadTestRows(userId),
  ]);

  let ids: string[];
  if (mode === "new") {
    const tested = new Set(rows.map((r) => r.cardId));
    ids = cards.filter((c) => !tested.has(c.id)).map((c) => c.id);
  } else {
    ids = retestEligible(rows, formatDate(today()));
  }

  const byId = new Map(cards.map((c) => [c.id, c]));
  return pickTestSet(ids, Math.random, TEST_SET_SIZE, (id) => byId.get(id)?.oxford === true).flatMap((id) => {
    const card = byId.get(id);
    if (!card) return [];
    return [
      {
        cardId: card.id,
        word: card.word,
        pos: card.pos,
        meaning: card.meaning,
        example: card.example,
        options: buildOptions(card, cards, Math.random),
      },
    ];
  });
}

// A server action is reachable by direct POST: check the shape, not just the type.
const answerSchema = z.object({
  cardId: z.string().min(1).max(100),
  choice: z.string().min(1).max(100).nullable(),
});

/** Records one answer. The first answer is kept; a later one replaces only the latest result. */
export async function answerTestQuestion(input: TestAnswerInput): Promise<TestAnswerResult> {
  const parsed = answerSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { cardId, choice } = parsed.data;
  const userId = getCurrentUserId();

  const [card] = await db
    .select({ id: vocabCards.id })
    .from(vocabCards)
    .where(and(eq(vocabCards.id, cardId), visibleCards(userId)))
    .limit(1);
  // Deleted since the set began.
  if (!card) return { ok: false };

  const outcome = outcomeOf(cardId, choice);
  const day = formatDate(today());
  await db
    .insert(vocabTestResults)
    .values({ userId, cardId, firstResult: outcome, firstOn: day, lastResult: outcome, lastOn: day })
    .onConflictDoUpdate({
      target: [vocabTestResults.userId, vocabTestResults.cardId],
      set: { lastResult: outcome, lastOn: day },
    });

  revalidatePath("/english");
  revalidatePath("/english/vocab");
  return { ok: true, outcome };
}
