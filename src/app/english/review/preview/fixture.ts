// Dev only: a small round for /english/review/preview, built from real pattern
// content (p001 as the new pattern, p002 as a due one) and a handful of words.
// Nothing here touches the database.
import { readFileSync } from "fs";
import { join } from "path";
import { z } from "zod";
import { subDays } from "date-fns";
import { formatDate, today } from "@/lib/dates";
import { patternSchema } from "@/lib/patterns/content";
import { seededRng } from "@/lib/quiz/distractors";
import { weekOf } from "@/lib/round/days";
import { assemblePlan, type PlanCard, type PlanPattern, type PlanSentence } from "@/lib/round/plan";
import type { TodayRound } from "@/lib/round/progress";

const CARDS: PlanCard[] = [
  { id: "fx-room", word: "Room", meaning: "ห้อง", level: "A1", pos: "noun", example: "Can I book a room for two nights?", source: "common" },
  { id: "fx-table", word: "Table", meaning: "โต๊ะ", level: "A1", pos: "noun", example: "Can I book a table for four people?", source: "common" },
  { id: "fx-night", word: "Night", meaning: "กลางคืน", level: "A1", pos: "noun", example: "We stayed for one night.", source: "common" },
  { id: "fx-ticket", word: "Ticket", meaning: "ตั๋ว", level: "A1", pos: "noun", example: "I need a ticket.", source: "common" },
  { id: "fx-people", word: "People", meaning: "ผู้คน", level: "A1", pos: "noun", example: "Many people came.", source: "common" },
  { id: "fx-palace", word: "Palace", meaning: "พระราชวัง", level: "A2", pos: "noun", example: "The palace was really impressive.", source: "common" },
];

/** Room has never been reviewed (its introduction shows), Table has. */
const WORD_IDS = ["fx-room", "fx-table"];
const REVIEWED = new Set(["fx-table"]);

const ROLES: Omit<PlanPattern, "frame">[] = [
  { patternId: "p002", role: "due", nextPosition: 2 },
  { patternId: "p001", role: "fresh", nextPosition: 1 },
];

export function buildPreviewRound(): TodayRound {
  const file = join(process.cwd(), "pattern-data", "patterns.json");
  const all = z.array(patternSchema).parse(JSON.parse(readFileSync(file, "utf-8")));
  const content = (id: string) => {
    const pattern = all.find((p) => p.id === id);
    if (!pattern) throw new Error(`preview: ${id} is not in patterns.json`);
    return pattern;
  };

  const patterns: PlanPattern[] = ROLES.map((r) => ({ ...r, frame: content(r.patternId).frame }));
  const sentences: PlanSentence[] = ROLES.flatMap(({ patternId }) =>
    content(patternId).sentences.map((s, i) => ({ ...s, patternId, position: i + 1 }))
  );

  const plan = assemblePlan({
    patterns,
    sentences,
    wordIds: WORD_IDS,
    cards: new Map(CARDS.map((c) => [c.id, c])),
    reviewedCardIds: REVIEWED,
    rng: seededRng("preview"),
  });
  const now = today();
  const day = formatDate(now);
  // The three days before today, matching streakBefore.
  const done = new Set([1, 2, 3].map((n) => formatDate(subDays(now, n))));
  return { day, plan, attempts: [], finished: false, streakBefore: 3, totalBefore: 9, week: weekOf(day, done) };
}
