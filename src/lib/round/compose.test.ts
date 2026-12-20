import { test } from "node:test";
import assert from "node:assert/strict";
import { newPatternCount, pickRoundWords, planPatterns, wordTier, type WordInfo } from "./compose";

const T = "2026-12-20";
const info = (id: string, level: WordInfo["level"] = "A1", source: WordInfo["source"] = "common"): WordInfo => ({
  id,
  level,
  source,
});
const cardsOf = (...items: WordInfo[]) => new Map(items.map((c) => [c.id, c]));
const pick = (input: Partial<Parameters<typeof pickRoundWords>[0]>) =>
  pickRoundWords({
    candidateIds: [],
    cards: new Map(),
    dueDates: new Map(),
    tests: new Map(),
    otherDueIds: [],
    today: T,
    ...input,
  });

test("new patterns shrink as due patterns grow", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 20].map(newPatternCount), [3, 3, 3, 2, 2, 1, 1, 0, 0]);
});

test("at most six due patterns and no new ones when more than six are due", () =>
  assert.deepEqual(
    planPatterns({ dueIds: ["d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8"], unstartedIds: ["n1"], leastRecentIds: [] }),
    { due: ["d1", "d2", "d3", "d4", "d5", "d6"], fresh: [], practice: [] }
  ));

test("new patterns are limited by what is left", () =>
  assert.deepEqual(planPatterns({ dueIds: [], unstartedIds: ["n1"], leastRecentIds: ["a"] }).fresh, ["n1"]));

test("a day with nothing due and nothing new practices the three least recent", () =>
  assert.deepEqual(planPatterns({ dueIds: [], unstartedIds: [], leastRecentIds: ["a", "b", "c", "d"] }).practice, [
    "a",
    "b",
    "c",
  ]));

test("practice happens only when the day would otherwise be empty", () =>
  assert.deepEqual(planPatterns({ dueIds: ["d1"], unstartedIds: [], leastRecentIds: ["a"] }).practice, []));

test("word tiers follow due, unknown, untested, known", () => {
  assert.equal(wordTier({ dueDate: "2026-12-20", today: T }), 1);
  assert.equal(wordTier({ dueDate: "2026-12-21", today: T }), 4);
  assert.equal(wordTier({ test: "unknown", today: T }), 2);
  assert.equal(wordTier({ today: T }), 3);
  assert.equal(wordTier({ test: "known", today: T }), 4);
});

test("lower tiers come first whatever the order of appearance", () => {
  const cards = cardsOf(info("known"), info("untested"), info("unknown"), info("due"));
  const ids = pick({
    candidateIds: ["known", "untested", "unknown", "due"],
    cards,
    dueDates: new Map([["due", "2026-12-19"]]),
    tests: new Map([
      ["known", "known"],
      ["unknown", "unknown"],
    ]),
  });
  assert.deepEqual(ids, ["due", "unknown", "untested", "known"]);
});

test("user and A2–B1 words come first within a tier", () => {
  const cards = cardsOf(info("a1", "A1"), info("b1", "B1"), info("mine", "A1", "user"), info("b2", "B2"));
  assert.deepEqual(pick({ candidateIds: ["a1", "b1"], cards }), ["b1", "a1"]);
  assert.deepEqual(pick({ candidateIds: ["b2", "a1", "mine"], cards }), ["mine", "b2", "a1"]);
});

test("deleted words are skipped and the round fills with other due words", () => {
  assert.deepEqual(
    pick({ candidateIds: ["gone", "a"], cards: cardsOf(info("a"), info("x")), otherDueIds: ["x", "a"] }),
    ["a", "x"]
  );
});

test("never more than five words and no duplicates", () => {
  const ids = ["a", "b", "a", "c", "d", "e", "f"];
  const picked = pick({ candidateIds: ids, cards: cardsOf(...["a", "b", "c", "d", "e", "f"].map((id) => info(id))) });
  assert.deepEqual(picked, ["a", "b", "c", "d", "e"]);
});
