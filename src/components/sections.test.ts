import { test } from "node:test";
import assert from "node:assert/strict";
import { sectionOf } from "./sections";

test("a page takes the colour of the section it sits in", () => {
  assert.equal(sectionOf("/english"), "english");
  assert.equal(sectionOf("/english/review/preview"), "english");
  assert.equal(sectionOf("/goals/123"), "goals");
});

test("anything else stays neutral, even when it only starts alike", () => {
  assert.equal(sectionOf("/"), "dashboard");
  assert.equal(sectionOf("/englishes"), "dashboard");
});
