import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPeriodRange } from "./format-period";

test("dates in one month share the month and year", () => {
  assert.equal(formatPeriodRange("2026-12-01", "2026-12-31", "th"), "1–31 ธ.ค. 2026");
  assert.equal(formatPeriodRange("2026-12-01", "2026-12-31", "en"), "1–31 Dec 2026");
});

test("dates in one year share the year", () => {
  assert.equal(formatPeriodRange("2026-11-15", "2026-12-31", "en"), "15 Nov – 31 Dec 2026");
});

test("dates in two years are both written out", () => {
  assert.equal(formatPeriodRange("2026-12-01", "2027-12-31", "en"), "1 Dec 2026 – 31 Dec 2027");
});

test("a single day is written once", () => {
  assert.equal(formatPeriodRange("2026-12-25", "2026-12-25", "en"), "25 Dec 2026");
});

test("a period open on one side says which", () => {
  assert.equal(formatPeriodRange("2026-12-01", null, "th"), "ตั้งแต่ 1 ธ.ค. 2026");
  assert.equal(formatPeriodRange("2026-12-01", null, "en"), "From 1 Dec 2026");
  assert.equal(formatPeriodRange(null, "2026-12-31", "en"), "Until 31 Dec 2026");
});

test("no dates, no text", () => {
  assert.equal(formatPeriodRange(null, null, "en"), "");
});
