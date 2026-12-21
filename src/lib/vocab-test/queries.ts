// Reads for the vocabulary-size test, shared by /english, /english/test and
// /english/vocab. Server-only, but not a "use server" file: these are plain
// functions, never callable from the client.
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { vocabCards, vocabTestResults } from "@/db/schema";
import { visibleCards } from "@/lib/srs/queries";
import { summarizeTest, type TestResultRow, type TestSummary } from "./logic";

/** This user's answers, for words the list still shows (a deleted word's answers drop out). */
export async function loadTestRows(userId: string): Promise<(TestResultRow & { oxford: boolean })[]> {
  return db
    .select({
      cardId: vocabTestResults.cardId,
      firstResult: vocabTestResults.firstResult,
      lastResult: vocabTestResults.lastResult,
      lastOn: vocabTestResults.lastOn,
      oxford: vocabCards.oxford,
    })
    .from(vocabTestResults)
    .innerJoin(vocabCards, eq(vocabCards.id, vocabTestResults.cardId))
    .where(and(eq(vocabTestResults.userId, userId), visibleCards(userId)));
}

/** `today` is "yyyy-MM-dd" from formatDate(today()). */
export async function loadTestSummary(userId: string, today: string): Promise<TestSummary> {
  const [totals, rows] = await Promise.all([
    db
      .select({ oxford: vocabCards.oxford, n: count() })
      .from(vocabCards)
      .where(visibleCards(userId))
      .groupBy(vocabCards.oxford),
    loadTestRows(userId),
  ]);
  const totalOf = (oxford: boolean) => totals.find((t) => t.oxford === oxford)?.n ?? 0;
  return summarizeTest({ oxford: totalOf(true), others: totalOf(false) }, rows, today);
}
