import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "fs";
import { join } from "path";
import { buildTiles, checkTiles, misplacedWords, tokenize } from "./tiles";
import { seededRng } from "../quiz/distractors";

test("punctuation is dropped and contractions stay whole", () =>
  assert.deepEqual(tokenize("I'm afraid we've run out, sorry!"), ["I'm", "afraid", "we've", "run", "out", "sorry"]));

test("hyphenated words and numbers stay one tile", () =>
  assert.deepEqual(tokenize("Can you double-check the 10 forms?"), [
    "Can",
    "you",
    "double-check",
    "the",
    "10",
    "forms",
  ]));

test("tiles hold the answer plus one word from another sentence", () => {
  const { answer, tiles } = buildTiles("Can I book a room?", ["Can I book a table?"], seededRng("t"));
  assert.deepEqual(answer, ["Can", "I", "book", "a", "room"]);
  assert.deepEqual([...tiles].sort(), ["Can", "I", "a", "book", "room", "table"].sort());
});

test("no distractor when every other word is already in the answer", () =>
  assert.equal(buildTiles("Can I book a room?", ["can I book a ROOM"], seededRng("t")).tiles.length, 5));

test("the extra tile is never a word the Thai prompt cannot tell apart, like the for a", () => {
  // "Can I book the room?" fits the same Thai sentence, so it must not be markable wrong.
  const swappable = "The an my your his her its our their this that these those some any";
  assert.equal(buildTiles("Can I book a room?", [swappable], seededRng("t")).tiles.length, 5);
  const { tiles } = buildTiles("Can I book a room?", ["Can I book the table?"], () => 0);
  assert.ok(tiles.includes("table") && !tiles.includes("the"), tiles.join(" "));
});

test("checking ignores case but not order", () => {
  assert.equal(checkTiles(["The", "cat", "saw", "the", "dog"], ["the", "cat", "saw", "The", "dog"]), true);
  assert.equal(checkTiles(["a", "b"], ["b", "a"]), false);
  assert.equal(checkTiles(["a", "b"], ["a"]), false);
});

test("only the word out of place is marked", () => {
  const answer = ["He", "was", "too", "tired", "to", "study"];
  assert.deepEqual([...misplacedWords(answer, ["He", "was", "tired", "too", "to", "study"])], [3]);
  assert.deepEqual([...misplacedWords(answer, ["he", "WAS", "too", "tired", "to", "study"])], []);
});

test("an extra word is marked, a missing one leaves the rest unmarked", () => {
  const answer = ["He", "was", "too", "tired", "to", "study"];
  assert.deepEqual([...misplacedWords(answer, [...answer, "book"])], [6]);
  assert.deepEqual([...misplacedWords(answer, ["was", "too", "tired", "to", "study"])], []);
  assert.deepEqual([...misplacedWords(answer, [])], []);
});

test("a word used twice is marked only where it is out of place", () => {
  const answer = ["The", "cat", "saw", "the", "dog"];
  assert.deepEqual([...misplacedWords(answer, ["the", "The", "cat", "saw", "dog"])], [1]);
  assert.equal(misplacedWords(answer, ["The", "dog", "saw", "the", "cat"]).size, 2);
});

test("a wrong order always marks at least one word unless words are missing", () => {
  const answer = ["a", "b", "c", "d"];
  for (const placed of [["b", "a", "c", "d"], ["d", "c", "b", "a"], ["a", "c", "b", "d"]]) {
    assert.ok(misplacedWords(answer, placed).size > 0, placed.join(" "));
  }
});

test("every sentence in the content tokenizes into clean tiles", () => {
  const patterns = JSON.parse(readFileSync(join(process.cwd(), "pattern-data", "patterns.json"), "utf-8"));
  for (const p of patterns) {
    for (const s of p.sentences) {
      const tokens = tokenize(s.en);
      assert.ok(tokens.length >= 3, s.id);
      for (const t of tokens) assert.match(t, /^[A-Za-z0-9][A-Za-z0-9'-]*$/, `${s.id}: ${t}`);
    }
  }
});
