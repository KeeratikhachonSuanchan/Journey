import { test } from "node:test";
import assert from "node:assert/strict";
import {
  acceptAttempt,
  answerMayRevalidate,
  isRoundDayOpen,
  missedItems,
  nextPositionAfterRound,
  nextStep,
  patternBuildResults,
  patternItemsComplete,
  patternResult,
  progressCounts,
  roundFinished,
  wordResult,
  type BuildItem,
  type ModelItem,
  type PatternRole,
  type RoundAttempt,
  type RoundPlan,
  type SentenceView,
  type WordItem,
} from "./progress";

const view = (sentenceId: string, position: number): SentenceView => ({
  sentenceId,
  position,
  frame: "Can I book ___?",
  en: "Can I book a room?",
  th: "ขอจองห้องได้ไหมครับ",
  slots: ["a room"],
  scene: { background: "hotel", items: [] },
  audioSrc: `/audio/patterns/${sentenceId}.mp3`,
});
const word = (cardId: string): WordItem => ({
  id: `w:${cardId}`,
  kind: "word",
  cardId,
  word: cardId,
  pos: "noun",
  meaning: "ห้อง",
  example: "",
  options: [],
  showIntro: false,
});
const model = (patternId: string, sentenceId: string, position: number, role: PatternRole): ModelItem => ({
  id: `m:${sentenceId}`,
  kind: "model",
  patternId,
  role,
  sentence: view(sentenceId, position),
});
const build = (patternId: string, sentenceId: string, position: number, role: PatternRole): BuildItem => ({
  id: `b:${sentenceId}`,
  kind: "build",
  patternId,
  role,
  sentence: view(sentenceId, position),
  tiles: ["Can", "I", "book", "a", "room"],
  answer: ["Can", "I", "book", "a", "room"],
});

const plan: RoundPlan = {
  version: 1,
  items: [
    word("a"),
    word("b"),
    model("p1", "p1-s1", 1, "fresh"),
    build("p1", "p1-s2", 2, "fresh"),
    build("p1", "p1-s3", 3, "fresh"),
    build("p2", "p2-s4", 4, "due"),
  ],
};

let clock = 0;
const answer = (attempts: RoundAttempt[], itemId: string, correct: boolean): RoundAttempt[] => [
  ...attempts,
  { itemId, correct, at: `2026-12-20T10:00:${String(clock++).padStart(2, "0")}Z` },
];
const answerAll = (attempts: RoundAttempt[], ids: string[], correct = true) =>
  ids.reduce((acc, id) => answer(acc, id, correct), attempts);
const step = (attempts: RoundAttempt[]) => {
  const s = nextStep(plan, attempts);
  return s && { id: s.item.id, retry: s.retry };
};

test("words come first, then patterns, in plan order", () => {
  assert.deepEqual(step([]), { id: "w:a", retry: false });
  assert.deepEqual(step(answerAll([], ["w:a", "w:b"])), { id: "m:p1-s1", retry: false });
});

test("a wrong word is asked again after the last word and before any pattern", () => {
  const attempts = answer(answer([], "w:a", false), "w:b", true);
  assert.deepEqual(step(attempts), { id: "w:a", retry: true });
});

test("a wrong sentence is built again after every other pattern item", () => {
  let attempts = answerAll([], ["w:a", "w:b", "m:p1-s1"]);
  attempts = answer(attempts, "b:p1-s2", false);
  attempts = answer(attempts, "b:p1-s3", true);
  assert.deepEqual(step(attempts), { id: "b:p2-s4", retry: false });
  attempts = answer(attempts, "b:p2-s4", true);
  assert.deepEqual(step(attempts), { id: "b:p1-s2", retry: true });
});

test("retries repeat until right, longest-waiting first", () => {
  let attempts = answerAll([], ["w:a", "w:b"], false);
  assert.deepEqual(step(attempts), { id: "w:a", retry: true });
  attempts = answer(attempts, "w:a", false);
  assert.deepEqual(step(attempts), { id: "w:b", retry: true });
  attempts = answer(attempts, "w:b", true);
  assert.deepEqual(step(attempts), { id: "w:a", retry: true });
  attempts = answer(attempts, "w:a", true);
  assert.deepEqual(step(attempts), { id: "m:p1-s1", retry: false });
});

test("resuming from saved attempts continues at the same step, including retries", () => {
  const attempts = answer(answer(answerAll([], ["w:a", "w:b"]), "m:p1-s1", true), "b:p1-s2", false);
  const saved = JSON.parse(JSON.stringify(attempts)) as RoundAttempt[];
  assert.deepEqual(step(saved), step(attempts));
  const pending = answerAll(saved, ["b:p1-s3", "b:p2-s4"]);
  assert.deepEqual(step(pending), { id: "b:p1-s2", retry: true });
});

test("the round finishes only when every item's latest attempt is right", () => {
  const ids = plan.items.map((i) => i.id);
  assert.equal(roundFinished(plan, answerAll([], ids)), true);
  assert.equal(roundFinished(plan, answer(answerAll([], ids.slice(0, -1)), "b:p2-s4", false)), false);
  assert.equal(nextStep(plan, answerAll([], ids)), null);
});

test("a resent answer is not accepted twice", () => {
  const attempts = [{ itemId: "w:a", correct: false, at: "t" }];
  assert.equal(acceptAttempt(attempts, "w:a", 0), false);
  assert.equal(acceptAttempt(attempts, "w:a", 1), true);
});

test("a new pattern left after its model sentence is not complete", () => {
  assert.equal(patternItemsComplete(plan, [{ itemId: "m:p1-s1", correct: true, at: "t" }], "p1"), false);
  assert.equal(patternItemsComplete(plan, answerAll([], ["m:p1-s1", "b:p1-s2", "b:p1-s3"]), "p1"), true);
});

test("the pattern result comes from first attempts only", () => {
  let attempts = answerAll([], ["m:p1-s1"]);
  attempts = answer(attempts, "b:p1-s2", false);
  attempts = answerAll(attempts, ["b:p1-s3", "b:p1-s2"]);
  const builds = patternBuildResults(plan, attempts, "p1");
  assert.deepEqual(builds, [
    { sentenceId: "p1-s2", position: 2, correct: false },
    { sentenceId: "p1-s3", position: 3, correct: true },
  ]);
  assert.equal(patternResult(builds), "again");
  assert.equal(patternResult([{ correct: true }, { correct: true }]), "good");
});

test("a word scores good when first answered right, again otherwise", () => {
  assert.equal(wordResult(true), "good");
  assert.equal(wordResult(false), "again");
});

test("the next sentence is the first wrong one, otherwise the one after the last", () => {
  assert.equal(nextPositionAfterRound([{ position: 2, correct: true }, { position: 3, correct: true }]), 4);
  assert.equal(nextPositionAfterRound([{ position: 2, correct: false }, { position: 3, correct: true }]), 2);
  assert.equal(nextPositionAfterRound([{ position: 2, correct: true }, { position: 3, correct: false }]), 3);
  assert.equal(nextPositionAfterRound([{ position: 6, correct: true }]), 1);
  assert.equal(nextPositionAfterRound([{ position: 4, correct: false }]), 4);
});

test("a round stays open until the end of the next day", () => {
  assert.equal(isRoundDayOpen("2026-12-20", "2026-12-20"), true);
  assert.equal(isRoundDayOpen("2026-12-20", "2026-12-21"), true);
  assert.equal(isRoundDayOpen("2026-12-20", "2026-12-22"), false);
  assert.equal(isRoundDayOpen("2026-12-31", "2027-01-01"), true);
});

test("only an answer to today's round revalidates, so play past midnight cannot create the next round early", () => {
  assert.equal(answerMayRevalidate("2026-12-20", "2026-12-20"), true);
  assert.equal(answerMayRevalidate("2026-12-20", "2026-12-21"), false);
  assert.equal(answerMayRevalidate("2026-12-31", "2027-01-01"), false);
});

test("progress counts items whose latest attempt is right", () => {
  const attempts = answer(answer([], "w:a", false), "w:b", true);
  assert.deepEqual(progressCounts(plan, attempts), { done: 1, total: 6 });
  assert.deepEqual(progressCounts(plan, answer(attempts, "w:a", true)), { done: 2, total: 6 });
});

test("the items missed are those first answered wrong, in plan order, however they ended", () => {
  const plan: RoundPlan = {
    version: 1,
    items: [word("a"), word("b"), model("p1", "s1", 1, "fresh"), build("p1", "s2", 2, "fresh"), build("p1", "s3", 3, "fresh")],
  };
  const at = "2026-12-25T10:00:00.000Z";
  const attempts: RoundAttempt[] = [
    { itemId: "w:a", correct: true, at },
    { itemId: "w:b", correct: false, at },
    { itemId: "w:b", correct: true, at },
    { itemId: "m:s1", correct: true, at },
    { itemId: "b:s2", correct: true, at },
    { itemId: "b:s3", correct: false, at },
    { itemId: "b:s3", correct: false, at },
    { itemId: "b:s3", correct: true, at },
  ];
  assert.deepEqual(
    missedItems(plan, attempts).map((i) => i.id),
    ["w:b", "b:s3"]
  );
  assert.deepEqual(missedItems(plan, []), []);
});
