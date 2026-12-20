import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePatterns, type Pattern } from "./content";

const cards = [
  { id: "c1", word: "Room" },
  { id: "c2", word: "Table" },
  { id: "c3", word: "Book" },
];

function fixture(): Pattern {
  const rows: [string, string, string, string][] = [
    ["a room", "two nights", "ขอจองห้องสองคืนได้ไหม", "c1"],
    ["a table", "four people", "ขอจองโต๊ะสำหรับสี่คนได้ไหม", "c2"],
    ["a room", "one night", "ขอจองห้องหนึ่งคืนได้ไหม", "c1"],
    ["a table", "tonight", "ขอจองโต๊ะคืนนี้ได้ไหม", "c2"],
    ["two rooms", "the weekend", "ขอจองสองห้องช่วงสุดสัปดาห์ได้ไหม", "c1"],
    ["a table", "lunch", "ขอจองโต๊ะมื้อเที่ยงได้ไหม", "c2"],
  ];
  return {
    id: "p001",
    frame: "Can I book ___ for ___?",
    topic: "travel",
    level: "A2",
    sentences: rows.map(([what, when, th, card], i) => ({
      id: `p001-s${i + 1}`,
      en: `Can I book ${what} for ${when}?`,
      th: `${th}ครับ`,
      slots: [what, when],
      vocabCardIds: [card],
      scene: { background: "hotel", items: [{ kind: "object", id: "bed", slot: "center" }] },
    })),
  };
}

function errorsFor(mutate: (p: Pattern) => void): string {
  const p = fixture();
  mutate(p);
  return validatePatterns([p], cards).join("\n");
}

/** Puts `word` in the first slot of the first sentence. */
const swap = (word: string) => (p: Pattern) => {
  p.sentences[0].slots = [word, "two nights"];
  p.sentences[0].en = `Can I book ${word} for two nights?`;
};

test("a valid pattern has no errors", () => {
  assert.deepEqual(validatePatterns([fixture()], cards), []);
});

test("sentence must equal the frame filled with its slots", () => {
  assert.match(errorsFor((p) => (p.sentences[1].en = "Can I get a table for four people?")), /p001-s2/);
});

test("slot count must match the number of blanks", () => {
  assert.match(errorsFor((p) => p.sentences[0].slots.pop()), /p001-s1/);
});

test("a frame has one or two blanks", () => {
  assert.match(errorsFor((p) => (p.frame = "Can I book a room?")), /p001/);
});

test("vocabulary ids must exist", () => {
  assert.match(errorsFor((p) => (p.sentences[0].vocabCardIds = ["nope"])), /p001-s1.*nope/);
});

test("a tagged word must appear as a whole word in the sentence", () => {
  assert.match(errorsFor(swap("a mushroom")), /p001-s1.*Room.*sentence/);
  assert.equal(errorsFor(swap("two Rooms")), "");
});

test("a tagged word may sit in the frame when another tagged word is in a slot", () => {
  assert.equal(errorsFor((p) => (p.sentences[0].vocabCardIds = ["c1", "c3"])), "");
});

test("at least one tagged word must be in a slot", () => {
  assert.match(errorsFor((p) => (p.sentences[0].vocabCardIds = ["c3"])), /p001-s1: no tagged word is in a slot/);
});

test("a pattern needs six sentences", () => {
  assert.notEqual(errorsFor((p) => p.sentences.pop()), "");
});

test("sentence ids follow the pattern id and position", () => {
  assert.match(errorsFor((p) => (p.sentences[2].id = "p001-s1")), /p001-s3/);
});

test("duplicate pattern ids and frames are rejected", () => {
  const sameId = fixture();
  assert.match(validatePatterns([fixture(), sameId], cards).join("\n"), /duplicate id/i);
  const sameFrame = fixture();
  sameFrame.id = "p002";
  sameFrame.frame = sameFrame.frame.toUpperCase();
  sameFrame.sentences.forEach((s, i) => (s.id = `p002-s${i + 1}`));
  assert.match(validatePatterns([fixture(), sameFrame], cards).join("\n"), /duplicate frame/i);
});

test("two scene items cannot share a slot", () => {
  const errors = errorsFor((p) => {
    p.sentences[0].scene.items = [
      { kind: "object", id: "bed", slot: "center" },
      { kind: "object", id: "key", slot: "center" },
    ];
  });
  assert.match(errors, /slot/);
});

test("a word deleted after a pattern was written does not invalidate it", () => {
  const p = fixture();
  assert.deepEqual(validatePatterns([p], [cards[1]], { written: new Set(["p001"]) }), []);
});

test("a new pattern still may not use an unknown vocabulary id", () => {
  const p = fixture();
  assert.match(validatePatterns([p], [cards[1]], { written: new Set(["p999"]) }).join("\n"), /c1/);
});

test("the Thai translation speaks as a man: ends with ครับ, no ฉัน or ค่ะ", () => {
  for (const th of ["ขอจองห้องได้ไหม", "ขอจองห้องได้ไหมคะ", "ฉันขอจองห้องครับ", "ได้ค่ะ ขอจองห้องครับ"]) {
    assert.match(errorsFor((p) => (p.sentences[0].th = th)), /p001-s1.*ครับ/, th);
  }
  assert.equal(errorsFor((p) => (p.sentences[0].th = "ผมอยากลองเล่นโยคะครับ")), "");
});
