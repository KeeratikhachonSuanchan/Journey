import { test } from "node:test";
import assert from "node:assert/strict";
import { audioOrder, spokenText, wordAudioSrc } from "./word-audio";

test("a word's recording is served by its card id", () => {
  assert.equal(wordAudioSrc("c001"), "/audio/words/c001.mp3");
});

test("a word is read as a short sentence", () => {
  assert.equal(spokenText({ id: "c001", word: "Family" }), "Family.");
  assert.equal(spokenText({ id: "c0104", word: "Living room" }), "Living room.");
});

test("a word that already ends a sentence keeps its own punctuation", () => {
  assert.equal(spokenText({ id: "x1", word: "How are you?" }), "How are you?");
  assert.equal(spokenText({ id: "x2", word: "Good job!" }), "Good job!");
});

test("a word read two ways is read in the card's sense", () => {
  // The card means ปิด, the verb, not "close by".
  assert.equal(spokenText({ id: "c0274", word: "Close" }), "to close.");
});

test("symbols are read as words", () => {
  assert.equal(spokenText({ id: "c2675", word: "A/B testing" }), "A B testing.");
});

test("the user's own words are recorded first, then Oxford words, then the rest", () => {
  const cards = [
    { id: "c0274", source: "common", oxford: false },
    { id: "c0219", source: "common", oxford: true },
    { id: "u052", source: "user", oxford: true },
    { id: "c045", source: "common", oxford: true },
    { id: "u001", source: "user", oxford: false },
  ];
  assert.deepEqual(
    audioOrder(cards).map((c) => c.id),
    ["u001", "u052", "c045", "c0219", "c0274"],
  );
});
