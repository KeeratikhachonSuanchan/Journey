// Reads for the vocabulary-size test, shared by /english, /english/test and
// /english/vocab. Server-only, but not a "use server" file: these are plain
// functions, never callable from the client.
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { vocabCards, vocabTestResults } from "@/db/schema";
import { visibleCards } from "@/lib/srs/queries";
import { estimateKnown, nextRetestOn, retestEligible, type TestResultRow, type TestSummary } from "./logic";

/** This user's answers, for words the list still shows (a deleted word's answers drop out). */
export async function loadTestRows(userId: string): Promise<TestResultRow[]> {
  return db
    .select({
      cardId: vocabTestResults.cardId,
      firstResult: vocabTestResults.firstResult,
      lastResult: vocabTestResults.lastResult,
      lastOn: vocabTestResults.lastOn,
    })
    .from(vocabTestResults)
    .innerJoin(vocabCards, eq(vocabCards.id, vocabTestResults.cardId))
    .where(and(eq(vocabTestResults.userId, userId), visibleCards(userId)));
}

/** `today` is "yyyy-MM-dd" from formatDate(today()). */
export async function loadTestSummary(userId: string, today: string): Promise<TestSummary> {
  const [[totalRow], rows] = await Promise.all([
    db.select({ n: count() }).from(vocabCards).where(visibleCards(userId)),
    loadTestRows(userId),
  ]);
  const total = totalRow.n;
  return {
    total,
    tested: rows.length,
    estimate: estimateKnown(total, rows),
    untested: Math.max(0, total - rows.length),
    retestable: retestEligible(rows, today).length,
    nextRetestOn: nextRetestOn(rows, today),
  };
}
