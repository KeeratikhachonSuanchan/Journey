import { test } from "node:test";
import assert from "node:assert/strict";
import { isAccidentalRating } from "./session";

test("a press right after the previous one is an accidental double press", () => {
  assert.equal(isAccidentalRating(1000, 1120), true);
  assert.equal(isAccidentalRating(1000, 1700), false);
  assert.equal(isAccidentalRating(null, 50), false);
});
