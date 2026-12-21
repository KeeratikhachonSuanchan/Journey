import { test } from "node:test";
import assert from "node:assert/strict";
import { dayActivity, type DayActivityInput } from "./day-activity";
import type { RoundItem, RoundPlan } from "./progress";

const DAY = "2026-12-21";

function word(cardId: string, text: string): RoundItem {
  return { id: `w:${cardId}`, kind: "word", cardId, word: text, pos: null, meaning: `${text} (th)`, example: `${text}.`, options: [], showIntro: false };
}

function sentence(sentenceId: string) {
  return { sentenceId, position: 1, frame: "I ___.", en: `${sentenceId} en`, th: `${sentenceId} th`, slots: [], scene: { parts: [] } as never, audioSrc: `/audio/patterns/${sentenceId}.mp3` };
}

const plan: RoundPlan = {
  version: 1,
  items: [
    word("c001", "Family"),
    word("c002", "Friend"),
    word("c003", "Weather"),
    { id: "m:p1-s1", kind: "model", patternId: "p1", role: "fresh", sentence: sentence("p1-s1") },
    { id: "b:p1-s2", kind: "build", patternId: "p1", role: "fresh", sentence: sentence("p1-s2"), tiles: [], answer: [] },
    { id: "b:p1-s3", kind: "build", patternId: "p1", role: "fresh", sentence: sentence("p1-s3"), tiles: [], answer: [] },
  ],
};

const at = "2026-12-21T10:00:00.000Z";
const attempts = [
  { itemId: "w:c001", correct: true, at },
  { itemId: "w:c002", correct: false, at },
  { itemId: "m:p1-s1", correct: true, at },
  { itemId: "b:p1-s2", correct: false, at },
  { itemId: "w:c002", correct: true, at },
  { itemId: "b:p1-s2", correct: true, at },
];

function input(over: Partial<DayActivityInput> = {}): DayActivityInput {
  return {
    day: DAY,
    round: { plan, progress: { attempts, appliedPatterns: [] }, finished: false },
    wordLogs: [],
    sentenceLogs: [],
    testRows: [],
    roadmap: [],
    ...over,
  };
}

test("a round's answered words are listed, and a first wrong answer marks one to study again", () => {
  const day = dayActivity(input());
  assert.equal(day.round, "started");
  assert.deepEqual(
    day.words.map((w) => [w.cardId, w.word, w.meaning, w.missed]),
    [
      ["c001", "Family", "Family (th)", false],
      ["c002", "Friend", "Friend (th)", true],
    ],
  );
});

test("a round's sentences are listed the same way, the new pattern's first sentence included", () => {
  const day = dayActivity(input());
  assert.deepEqual(
    day.sentences.map((s) => [s.sentenceId, s.en, s.th, s.audioSrc, s.missed]),
    [
      ["p1-s1", "p1-s1 en", "p1-s1 th", "/audio/patterns/p1-s1.mp3", false],
      ["p1-s2", "p1-s2 en", "p1-s2 th", "/audio/patterns/p1-s2.mp3", true],
    ],
  );
});

test("review logs add their words and sentences once, after the round's", () => {
  const day = dayActivity(
    input({
      wordLogs: [
        { cardId: "c002", word: "Friend", meaning: "Friend (th)", pos: null, example: "", result: "good" },
        { cardId: "c010", word: "Harvest", meaning: "เก็บเกี่ยว", pos: null, example: "", result: "good" },
        { cardId: "c010", word: "Harvest", meaning: "เก็บเกี่ยว", pos: null, example: "", result: "again" },
      ],
      sentenceLogs: [
        { sentenceId: "p1-s2", en: "p1-s2 en", th: "p1-s2 th", result: "good" },
        { sentenceId: "p9-s1", en: "p9-s1 en", th: "p9-s1 th", result: "good" },
      ],
    }),
  );
  assert.deepEqual(
    day.words.map((w) => [w.cardId, w.missed]),
    [
      ["c001", false],
      ["c002", true],
      ["c010", true],
    ],
  );
  assert.deepEqual(
    day.sentences.map((s) => [s.sentenceId, s.audioSrc, s.missed]),
    [
      ["p1-s1", "/audio/patterns/p1-s1.mp3", false],
      ["p1-s2", "/audio/patterns/p1-s2.mp3", true],
      ["p9-s1", "/audio/patterns/p9-s1.mp3", false],
    ],
  );
});

test("the test part counts that day's answer for each word and lists the words not known", () => {
  const row = (cardId: string, wordText: string, first: [string, "correct" | "wrong" | "dont_know"], last: [string, "correct" | "wrong" | "dont_know"]) => ({
    cardId,
    word: wordText,
    meaning: `${wordText} (th)`,
    firstOn: first[0],
    firstResult: first[1],
    lastOn: last[0],
    lastResult: last[1],
  });
  const day = dayActivity(
    input({
      testRows: [
        row("c102", "Cherry", [DAY, "wrong"], ["2026-12-30", "correct"]),
        row("c100", "Apple", [DAY, "correct"], [DAY, "correct"]),
        row("c101", "Banana", ["2026-12-01", "correct"], [DAY, "dont_know"]),
      ],
    }),
  );
  assert.equal(day.test?.tested, 3);
  assert.equal(day.test?.known, 1);
  assert.deepEqual(
    day.test?.unknown.map((w) => w.word),
    ["Banana", "Cherry"],
  );
});

test("a day with nothing has no round, no test part and empty lists", () => {
  const day = dayActivity(input({ round: null }));
  assert.deepEqual(day, { day: DAY, round: "none", words: [], sentences: [], test: null, roadmap: [] });
});

test("a finished round reads as finished, and Roadmap items are listed once", () => {
  const day = dayActivity(
    input({
      round: { plan, progress: { attempts, appliedPatterns: [] }, finished: true },
      roadmap: [
        { phase: "shadowing", itemKey: "shadow_one_clip" },
        { phase: "shadowing", itemKey: "shadow_one_clip" },
        { phase: "listening_immersion", itemKey: "listen_15min" },
      ],
    }),
  );
  assert.equal(day.round, "finished");
  assert.deepEqual(day.roadmap, ["shadowing.shadow_one_clip", "listening_immersion.listen_15min"]);
});
