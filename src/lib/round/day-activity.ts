// What one day's practice was, for looking back at it: the round's words and
// sentences (with the ones first answered wrong marked), older review logs,
// the vocabulary test answers of that day, and ticked Roadmap items.
import type { ReviewResult } from "../../db/schema";
import { sentenceAudioSrc } from "./plan";
import type { RoundAttempt, RoundPlan, RoundProgress } from "./progress";

export type TestResult = "correct" | "wrong" | "dont_know";
export type DayWord = { cardId: string; word: string; meaning: string; pos: string | null; example: string; missed: boolean };
export type DaySentence = { sentenceId: string; en: string; th: string; audioSrc: string; missed: boolean };
export type DayTest = { tested: number; known: number; unknown: { cardId: string; word: string; meaning: string }[] };
export type DayActivity = {
  day: string;
  round: "none" | "started" | "finished";
  words: DayWord[];
  sentences: DaySentence[];
  test: DayTest | null;
  /** "phase.itemKey", labels in src/app/english/roadmap-data.ts. */
  roadmap: string[];
};
export type DayActivityInput = {
  day: string;
  round: { plan: RoundPlan; progress: RoundProgress; finished: boolean } | null;
  wordLogs: (Omit<DayWord, "missed"> & { result: ReviewResult })[];
  sentenceLogs: (Omit<DaySentence, "missed" | "audioSrc"> & { result: ReviewResult })[];
  testRows: {
    cardId: string;
    word: string;
    meaning: string;
    firstOn: string;
    firstResult: TestResult;
    lastOn: string;
    lastResult: TestResult;
  }[];
  roadmap: { phase: string; itemKey: string }[];
};

/** null when the item was never answered; otherwise whether its first answer was wrong. */
function firstWrong(attempts: readonly RoundAttempt[], itemId: string): boolean | null {
  const first = attempts.find((a) => a.itemId === itemId);
  return first ? !first.correct : null;
}

export function dayActivity(input: DayActivityInput): DayActivity {
  const words = new Map<string, DayWord>();
  const sentences = new Map<string, DaySentence>();

  if (input.round) {
    const { attempts } = input.round.progress;
    for (const item of input.round.plan.items) {
      const missed = firstWrong(attempts, item.id);
      if (missed === null) continue;
      if (item.kind === "word") {
        const { cardId, word, meaning, pos, example } = item;
        words.set(cardId, { cardId, word, meaning, pos, example, missed });
      } else {
        const { sentenceId, en, th, audioSrc } = item.sentence;
        sentences.set(sentenceId, { sentenceId, en, th, audioSrc, missed });
      }
    }
  }

  const fromRound = new Set([...words.keys(), ...sentences.keys()]);
  for (const { result, ...log } of input.wordLogs) {
    if (fromRound.has(log.cardId)) continue;
    const seen = words.get(log.cardId);
    words.set(log.cardId, { ...log, missed: (seen?.missed ?? false) || result === "again" });
  }
  for (const { result, ...log } of input.sentenceLogs) {
    if (fromRound.has(log.sentenceId)) continue;
    const seen = sentences.get(log.sentenceId);
    const missed = (seen?.missed ?? false) || result === "again";
    sentences.set(log.sentenceId, { ...log, audioSrc: sentenceAudioSrc(log.sentenceId), missed });
  }

  const answers = input.testRows
    .filter((r) => r.firstOn === input.day || r.lastOn === input.day)
    .map((r) => ({ ...r, result: r.lastOn === input.day ? r.lastResult : r.firstResult }));
  const test: DayTest | null = answers.length
    ? {
        tested: answers.length,
        known: answers.filter((a) => a.result === "correct").length,
        unknown: answers
          .filter((a) => a.result !== "correct")
          .map(({ cardId, word, meaning }) => ({ cardId, word, meaning }))
          .sort((a, b) => a.word.localeCompare(b.word)),
      }
    : null;

  const round = !input.round ? "none" : input.round.finished ? "finished" : "started";
  return {
    day: input.day,
    round,
    words: [...words.values()],
    sentences: [...sentences.values()],
    test,
    roadmap: [...new Set(input.roadmap.map((r) => `${r.phase}.${r.itemKey}`))],
  };
}
