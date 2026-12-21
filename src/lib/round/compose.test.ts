import { test } from "node:test";
import assert from "node:assert/strict";
import { newPatternCount, pickRoundWords, planPatterns, wordTier, type WordInfo } from "./compose";

const T = "2026-12-20";
const info = (
  id: string,
  level: WordInfo["level"] = "A1",
  source: WordInfo["source"] = "common",
  oxford = false
): WordInfo => ({ id, level, source, oxford });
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

test("Oxford words come before other words within a tier, whatever their level", () => {
  const cards = cardsOf(info("deadline", "B1"), info("before", "A1", "common", true));
  assert.deepEqual(pick({ candidateIds: ["deadline", "before"], cards }), ["before", "deadline"]);
});

test("Oxford words and the user's own words rank together, then A2–B1 decides", () => {
  const cards = cardsOf(info("mine", "A1", "user"), info("other", "A2"), info("ox", "B1", "common", true));
  assert.deepEqual(pick({ candidateIds: ["mine", "other", "ox"], cards }), ["ox", "mine", "other"]);
});

test("within the same group B2 comes before A1", () => {
  const cards = cardsOf(info("easy", "A1", "common", true), info("hard", "B2", "common", true));
  assert.deepEqual(pick({ candidateIds: ["easy", "hard"], cards }), ["hard", "easy"]);
});

test("a due word still beats an untested Oxford word", () => {
  const cards = cardsOf(info("ox", "B1", "common", true), info("due", "B2"));
  assert.deepEqual(pick({ candidateIds: ["ox", "due"], cards, dueDates: new Map([["due", T]]) }), ["due", "ox"]);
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
