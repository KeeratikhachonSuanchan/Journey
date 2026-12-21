import { test } from "node:test";
import assert from "node:assert/strict";
import {
  estimateKnown,
  nextRetestOn,
  outcomeOf,
  parseWordStatus,
  pickTestSet,
  retestEligible,
  summarizeTest,
  wordStatus,
  type TestOutcome,
  type TestResultRow,
} from "./logic";
import { seededRng } from "../quiz/distractors";

let nextId = 0;
const rows = (n: number, outcome: TestOutcome, lastOutcome?: TestOutcome, lastOn = "2026-12-01"): TestResultRow[] =>
  Array.from({ length: n }, () => ({
    cardId: `c${nextId++}`,
    firstResult: outcome,
    lastResult: lastOutcome ?? outcome,
    lastOn,
  }));

test("estimate extrapolates the first-attempt rate and subtracts lucky guesses", () =>
  assert.deepEqual(estimateKnown(1000, [...rows(60, "correct"), ...rows(30, "wrong"), ...rows(10, "dont_know")]), {
    known: 500,
    margin: 90,
  }));

test("retests change tested words but not the rate used for untested ones", () => {
  // first 60/30/10, last 70 correct / 25 wrong / 5 dont_know → 70 - 25/3 + 900 * 0.5
  const flipped = [
    ...rows(60, "correct"),
    ...rows(10, "wrong", "correct"),
    ...rows(20, "wrong"),
    ...rows(5, "dont_know", "wrong"),
    ...rows(5, "dont_know"),
  ];
  assert.equal(estimateKnown(1000, flipped)!.known, 512);
});

test("no estimate before fifty words", () => assert.equal(estimateKnown(1000, rows(49, "correct")), null));

test("everything tested gives the exact count and no margin", () =>
  assert.deepEqual(estimateKnown(100, [...rows(80, "correct"), ...rows(15, "wrong"), ...rows(5, "dont_know")]), {
    known: 75,
    margin: 0,
  }));

test("heavy guessing never goes below zero", () =>
  assert.deepEqual(estimateKnown(1000, [...rows(10, "correct"), ...rows(40, "wrong")]), { known: 0, margin: 0 }));

test("unknown words can be retested after seven days", () => {
  const today = "2026-12-20";
  const list: TestResultRow[] = [
    { cardId: "w13", firstResult: "wrong", lastResult: "wrong", lastOn: "2026-12-13" },
    { cardId: "w14", firstResult: "wrong", lastResult: "wrong", lastOn: "2026-12-14" },
    { cardId: "ok", firstResult: "wrong", lastResult: "correct", lastOn: "2026-12-01" },
    { cardId: "dk", firstResult: "dont_know", lastResult: "dont_know", lastOn: "2026-12-01" },
  ];
  assert.deepEqual(retestEligible(list, today).sort(), ["dk", "w13"]);
});

test("the next retest date is the earliest waiting word plus seven days", () => {
  const today = "2026-12-20";
  const list: TestResultRow[] = [
    { cardId: "a", firstResult: "wrong", lastResult: "wrong", lastOn: "2026-12-18" },
    { cardId: "b", firstResult: "dont_know", lastResult: "dont_know", lastOn: "2026-12-15" },
    { cardId: "c", firstResult: "correct", lastResult: "correct", lastOn: "2026-12-19" },
  ];
  assert.equal(nextRetestOn(list, today), "2026-12-22");
  assert.equal(nextRetestOn(list.slice(2), today), null);
});

test("a test set has at most fifty distinct words from the given ids", () => {
  const ids = Array.from({ length: 120 }, (_, i) => `id${i}`);
  const set = pickTestSet(ids, seededRng("set"));
  assert.equal(set.length, 50);
  assert.equal(new Set(set).size, 50);
  assert.ok(set.every((id) => ids.includes(id)));
  assert.equal(pickTestSet(ids.slice(0, 30), seededRng("set")).length, 30);
});

test("Oxford words fill a test set before any other word", () => {
  const others = Array.from({ length: 60 }, (_, i) => `o${i}`);
  const oxford = Array.from({ length: 10 }, (_, i) => `x${i}`);
  const isOxford = (id: string) => id.startsWith("x");
  const mixed = pickTestSet([...others, ...oxford], seededRng("mix"), 50, isOxford);
  assert.equal(mixed.length, 50);
  assert.equal(new Set(mixed).size, 50);
  assert.deepEqual(mixed.filter(isOxford).sort(), [...oxford].sort());

  const plenty = Array.from({ length: 70 }, (_, i) => `x${i}`);
  assert.ok(pickTestSet([...others, ...plenty], seededRng("mix"), 50, isOxford).every(isOxford));
});

test("the summary counts Oxford words apart from the rest", () => {
  const ox = rows(60, "correct").map((r) => ({ ...r, oxford: true }));
  const rest = rows(10, "wrong", "wrong", "2026-12-01").map((r) => ({ ...r, oxford: false }));
  const summary = summarizeTest({ oxford: 1000, others: 500 }, [...ox, ...rest], "2026-12-20");
  assert.equal(summary.oxford.total, 1000);
  assert.equal(summary.oxford.tested, 60);
  assert.deepEqual(summary.oxford.estimate, estimateKnown(1000, ox));
  assert.deepEqual(summary.others, { total: 500, tested: 10, estimate: null });
  assert.equal(summary.untested, 1430);
  assert.equal(summary.retestable, 10);
  assert.equal(summary.nextRetestOn, null);
});

test("outcome and status", () => {
  assert.equal(outcomeOf("a", "a"), "correct");
  assert.equal(outcomeOf("a", "b"), "wrong");
  assert.equal(outcomeOf("a", null), "dont_know");
  assert.equal(wordStatus("correct"), "known");
  assert.equal(wordStatus("wrong"), "unknown");
  assert.equal(wordStatus("dont_know"), "unknown");
  assert.equal(wordStatus(undefined), "untested");
});

test("only a real status name in ?test= becomes a filter", () => {
  assert.equal(parseWordStatus("known"), "known");
  assert.equal(parseWordStatus("unknown"), "unknown");
  assert.equal(parseWordStatus("untested"), "untested");
  assert.equal(parseWordStatus("all"), undefined);
  assert.equal(parseWordStatus("Known"), undefined);
  assert.equal(parseWordStatus(["known", "unknown"]), undefined);
  assert.equal(parseWordStatus(undefined), undefined);
});
