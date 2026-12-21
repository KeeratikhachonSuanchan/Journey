import { test } from "node:test";
import assert from "node:assert/strict";
import { vocabularyList } from "./word-list";

const card = (id: string, word: string, level: string, source = "common", oxford = false) => ({
  id,
  word,
  level,
  source,
  oxford,
});

test("the learner's own words and Oxford words are listed apart from the other words", () => {
  const text = vocabularyList([
    card("c2", "Deadline", "B1"),
    card("c1", "Before", "A2", "common", true),
    card("u1", "Hangi", "A1", "user"),
  ]);
  const [preferred, others] = text.split("Other words:");
  assert.match(preferred, /u1 Hangi/);
  assert.match(preferred, /c1 Before/);
  assert.doesNotMatch(preferred, /Deadline/);
  assert.match(others, /c2 Deadline/);
});

test("catalog words outside A2–B1 are left out, Oxford or not; the learner's own words never are", () => {
  const text = vocabularyList([
    card("c1", "Apple", "A1", "common", true),
    card("c2", "Ambiguous", "B2", "common", true),
    card("u1", "Kumara", "B2", "user"),
  ]);
  assert.doesNotMatch(text, /Apple|Ambiguous/);
  assert.match(text, /u1 Kumara/);
});

test("within a part the learner's own words come first, then by id", () =>
  assert.deepEqual(
    vocabularyList([
      card("c9", "Order", "A2", "common", true),
      card("u2", "Tramping", "A2", "user", true),
      card("c3", "Issue", "B1", "common", true),
    ])
      .split("\n")
      .filter((line) => /^[cu]\d/.test(line)),
    ["u2 Tramping", "c3 Issue", "c9 Order"]
  ));
