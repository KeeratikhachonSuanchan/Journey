// Reads shared by /english and /english/review. Server-only, but not a
// "use server" file: these are plain functions, never callable from the client.
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { englishDailyRounds, englishPracticeLogs, patternReviewLogs, vocabReviewLogs } from "@/db/schema";
import { countedDays } from "./days";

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

export async function loadRoundStatus(userId: string, day: string): Promise<"none" | "started" | "finished"> {
  const [row] = await db
    .select({ finishedAt: englishDailyRounds.finishedAt })
    .from(englishDailyRounds)
    .where(and(eq(englishDailyRounds.userId, userId), eq(englishDailyRounds.day, day)))
    .limit(1);
  if (!row) return "none";
  return row.finishedAt ? "finished" : "started";
}
