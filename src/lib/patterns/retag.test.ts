import { test } from "node:test";
import assert from "node:assert/strict";
import { findTagCandidates, retagSentence } from "./retag";

const cards = [
  { id: "a", word: "Book" },
  { id: "b", word: "Room" },
  { id: "c", word: "Excuse me" },
  { id: "d", word: "Excuse" },
  { id: "e", word: "Afraid" },
  { id: "f", word: "Like" },
];

test("finds whole words anywhere in the sentence, in order of appearance", () =>
  assert.deepEqual(findTagCandidates("Can I book two rooms?", cards, []), ["a", "b"]));

test("a word inside a longer matched phrase is not tagged on its own", () =>
  assert.deepEqual(findTagCandidates("Excuse me, is this seat free?", cards, []), ["c"]));

test("an exclusion with a context applies only when the sentence matches it", () => {
  const ex = [{ word: "afraid", when: /I'm afraid/i }];
  assert.deepEqual(findTagCandidates("I'm afraid we've run out.", cards, ex), []);
  assert.deepEqual(findTagCandidates("She is afraid of dogs.", cards, ex), ["e"]);
});

test("an exclusion without a context never tags the word", () =>
  assert.deepEqual(findTagCandidates("I like it.", cards, [{ word: "Like" }]), []));

test("retagging keeps existing tags first and adds new ones once", () =>
  assert.deepEqual(retagSentence(["b"], "Can I book two rooms?", cards, []), ["b", "a"]));
