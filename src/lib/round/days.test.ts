import { test } from "node:test";
import assert from "node:assert/strict";
import { countedDays, monthGrid, monthParam, parseDayParam, parseMonthParam, shiftMonth, streakSummary } from "./days";

test("a day from the URL is kept when it is a real day up to today", () => {
  assert.equal(parseDayParam("2026-12-14", "2026-12-21"), "2026-12-14");
  assert.equal(parseDayParam("2026-12-21", "2026-12-21"), "2026-12-21");
});

test("a missing, malformed, impossible or future day means today", () => {
  for (const param of [undefined, "", "abc", "2026-13-01", "2026-02-30", "2026-12-22", "2026-1-5"]) {
    assert.equal(parseDayParam(param, "2026-12-21"), "2026-12-21", String(param));
  }
});

test("old activity counts only before the first round, finished rounds always count", () => {
  const days = countedDays({
    legacyDays: ["2026-12-14", "2026-12-21", "2026-12-22"],
    finishedRoundDays: ["2026-12-21"],
    firstRoundDay: "2026-12-21",
  });
  assert.deepEqual([...days].sort(), ["2026-12-14", "2026-12-21"]);
});

test("before any round, all old activity counts", () =>
  assert.equal(
    countedDays({ legacyDays: ["2026-09-15", "2026-12-11"], finishedRoundDays: [], firstRoundDay: null }).size,
    2
  ));

test("streak keeps yesterday's value until today ends, total counts every day", () => {
  const days = new Set(["2026-12-13", "2026-12-14", "2026-12-15"]);
  assert.deepEqual(streakSummary(days, new Date(2026, 11, 16)), { streak: 3, total: 3 });
  assert.deepEqual(streakSummary(days, new Date(2026, 11, 17)), { streak: 0, total: 3 });
});

test("December 2026 starts on a Tuesday and has five Monday-first weeks", () => {
  const weeks = monthGrid(2026, 11);
  assert.equal(weeks.length, 5);
  assert.deepEqual(weeks[0].slice(0, 2), [null, "2026-12-01"]);
  assert.deepEqual(weeks[2][0], "2026-12-14");
  assert.deepEqual(weeks[4], ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null, null]);
});

test("a month starting on Monday has no empty cells before day one", () => {
  const weeks = monthGrid(2027, 1); // February 2027 starts on a Monday
  assert.equal(weeks[0][0], "2027-02-01");
  assert.equal(weeks.length, 4);
});

test("month parameter falls back to the current month", () => {
  const now = new Date(2026, 11, 20);
  assert.deepEqual(parseMonthParam("2026-11", now), { year: 2026, monthIndex: 10 });
  assert.deepEqual(parseMonthParam("2027-01", now), { year: 2026, monthIndex: 11 });
  assert.deepEqual(parseMonthParam("nope", now), { year: 2026, monthIndex: 11 });
  assert.deepEqual(parseMonthParam("2026-13", now), { year: 2026, monthIndex: 11 });
  assert.deepEqual(parseMonthParam(undefined, now), { year: 2026, monthIndex: 11 });
});

test("months shift across years", () => {
  assert.deepEqual(shiftMonth(2026, 0, -1), { year: 2025, monthIndex: 11 });
  assert.deepEqual(shiftMonth(2026, 11, 1), { year: 2027, monthIndex: 0 });
  assert.equal(monthParam(2026, 11), "2026-12");
});
