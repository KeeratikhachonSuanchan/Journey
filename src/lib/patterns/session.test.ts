import { test } from "node:test";
import assert from "node:assert/strict";
import { nextPosition, newPatternLimit, isAccidentalRating } from "./session";

test("after the introduction the model sentence is recalled first", () => {
  for (const result of ["again", "hard", "good", "easy"] as const) {
    assert.equal(nextPosition(1, result, true), 1);
  }
});

test("a passed sentence moves on and wraps after the sixth", () => {
  assert.equal(nextPosition(1, "good", false), 2);
  assert.equal(nextPosition(4, "hard", false), 5);
  assert.equal(nextPosition(6, "easy", false), 1);
});

test("a forgotten sentence comes back", () => {
  assert.equal(nextPosition(4, "again", false), 4);
});

test("new patterns are capped by the daily quota and the session limit", () => {
  assert.equal(newPatternLimit(0, 0, 40), 3);
  assert.equal(newPatternLimit(39, 0, 40), 1);
  assert.equal(newPatternLimit(40, 0, 40), 0);
  assert.equal(newPatternLimit(0, 3, 40), 0);
  assert.equal(newPatternLimit(0, 5, 40), 0);
});

test("a rating right after the previous one is an accidental double press", () => {
  assert.equal(isAccidentalRating(1000, 1120), true);
  assert.equal(isAccidentalRating(1000, 1700), false);
  assert.equal(isAccidentalRating(null, 50), false);
});
