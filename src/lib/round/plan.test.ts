import { test } from "node:test";
import assert from "node:assert/strict";
import { assemblePlan, candidateWordIds, roundPositions, type PlanCard, type PlanPattern, type PlanSentence } from "./plan";
import { seededRng } from "../quiz/distractors";
import type { BuildItem, WordItem } from "./progress";

const patterns: PlanPattern[] = [
  { patternId: "p2", frame: "Where is the ___?", role: "due", nextPosition: 4 },
  { patternId: "p1", frame: "I saw a ___ today.", role: "fresh", nextPosition: 1 },
  { patternId: "p3", frame: "Do you like ___?", role: "practice", nextPosition: 1 },
];

const tags: Record<string, string[]> = {
  "p2-s4": ["c3"],
  "p1-s1": ["c4", "c3"],
  "p1-s2": ["c5"],
  "p1-s3": ["c6"],
  "p3-s1": ["c7"],
  "p1-s5": ["c8"],
};
const slots = ["cat", "dog", "fish", "bird", "horse", "cow"];
const sentences: PlanSentence[] = patterns.flatMap((p) =>
  slots.map((slot, i) => {
    const id = `${p.patternId}-s${i + 1}`;
    return {
      id,
      patternId: p.patternId,
      position: i + 1,
      en: p.frame.replace("___", slot),
      th: `ประโยค ${id} ครับ`,
      slots: [slot],
      vocabCardIds: tags[id] ?? ["c2"],
      scene: { background: "office", items: [] },
    };
  })
);

const meanings = ["แมว", "หมา", "ปลา", "นก", "ม้า", "วัว", "ไก่", "เป็ด"];
const cards = new Map<string, PlanCard>(
  meanings.map((meaning, i) => {
    const id = `c${i + 1}`;
    return [id, { id, word: `word${i + 1}`, meaning, level: i % 2 ? "A2" : "A1", pos: "noun", example: "", source: "common" }];
  })
);

const plan = (wordIds = ["c1", "c2"], reviewed = new Set<string>()) =>
  assemblePlan({ patterns, sentences, wordIds, cards, reviewedCardIds: reviewed, rng: seededRng("2026-12-20") });

test("new patterns show the model then build two sentences; others build their next sentence", () => {
  assert.deepEqual(roundPositions("fresh", 5), { model: 1, builds: [2, 3] });
  assert.deepEqual(roundPositions("due", 4), { model: null, builds: [4] });
  assert.deepEqual(roundPositions("practice", 6), { model: null, builds: [6] });
});

test("items run words, due builds, new model and builds, then practice", () => {
  const { version, items } = plan();
  assert.equal(version, 1);
  assert.deepEqual(
    items.map((i) => i.id),
    ["w:c1", "w:c2", "b:p2-s4", "m:p1-s1", "b:p1-s2", "b:p1-s3", "b:p3-s1"]
  );
  const due = items[2] as BuildItem;
  assert.equal(due.sentence.frame, "Where is the ___?");
  assert.equal(due.sentence.audioSrc, "/audio/patterns/p2-s4.mp3");
  assert.equal(due.role, "due");
});

test("word items offer four options with the right meaning once", () => {
  const word = plan().items[0] as WordItem;
  assert.equal(word.options.length, 4);
  assert.deepEqual(
    word.options.filter((o) => o.cardId === "c1"),
    [{ cardId: "c1", meaning: "แมว" }]
  );
});

test("only never-reviewed words show the introduction first", () => {
  const [c1, c2] = plan(["c1", "c2"], new Set(["c1"])).items as WordItem[];
  assert.equal(c1.showIntro, false);
  assert.equal(c2.showIntro, true);
});

test("a word deleted since the round was chosen is skipped", () => {
  const words = plan(["c1", "gone"]).items.filter((i) => i.kind === "word");
  assert.deepEqual(
    words.map((i) => i.id),
    ["w:c1"]
  );
});

test("candidate words come only from the sentences shown today, in order, without repeats", () =>
  assert.deepEqual(candidateWordIds(patterns, sentences), ["c3", "c4", "c5", "c6", "c7"]));

test("build items hold every answer word plus at most one other", () => {
  const builds = plan().items.filter((i): i is BuildItem => i.kind === "build");
  assert.deepEqual(builds[0].answer, ["Where", "is", "the", "bird"]);
  for (const b of builds) {
    const rest = [...b.tiles];
    for (const w of b.answer) {
      const at = rest.indexOf(w);
      assert.ok(at >= 0, `${b.id}: ${w}`);
      rest.splice(at, 1);
    }
    assert.ok(rest.length <= 1, b.id);
  }
});
