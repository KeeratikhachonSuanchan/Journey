import { test } from "node:test";
import assert from "node:assert/strict";
import {
  countedDays,
  lineCell,
  monthGrid,
  monthParam,
  parseDayParam,
  parseMonthParam,
  shiftMonth,
  streakSummary,
  weekOf,
} from "./days";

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

test("a day's week runs Monday to Sunday and knows its finished days", () => {
  // A Sunday: the week that ends on it, not the one that starts the day after.
  const week = weekOf("2026-12-27", new Set(["2026-12-21", "2026-12-24", "2026-12-28"]));
  assert.equal(week.length, 7);
  assert.equal(week[0].day, "2026-12-21");
  assert.equal(week[6].day, "2026-12-27");
  assert.deepEqual(
    week.filter((d) => d.done).map((d) => d.day),
    ["2026-12-21", "2026-12-24"]
  );
});

test("a week can cross into another month and year", () =>
  assert.deepEqual(
    weekOf("2027-01-01", new Set()).map((d) => d.day),
    ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]
  ));

test("the line joins finished days and stays dashed up to an unfinished today", () => {
  const done = new Set(["2026-12-23", "2026-12-24"]);
  const today = "2026-12-25";
  assert.deepEqual(lineCell("2026-12-22", done, today), { done: false, before: false, after: false, soon: false });
  assert.deepEqual(lineCell("2026-12-23", done, today), { done: true, before: false, after: true, soon: false });
  assert.deepEqual(lineCell("2026-12-24", done, today), { done: true, before: true, after: true, soon: true });
  assert.deepEqual(lineCell("2026-12-25", done, today), { done: false, before: true, after: false, soon: true });
});

test("a finished today is joined by a solid line and nothing runs on to tomorrow", () => {
  const done = new Set(["2026-12-24", "2026-12-25"]);
  assert.deepEqual(lineCell("2026-12-24", done, "2026-12-25"), { done: true, before: false, after: true, soon: false });
  assert.deepEqual(lineCell("2026-12-25", done, "2026-12-25"), { done: true, before: true, after: false, soon: false });
});

test("a missed day breaks the line on both sides", () => {
  const done = new Set(["2026-12-21", "2026-12-23"]);
  assert.equal(lineCell("2026-12-21", done, "2026-12-25").after, false);
  assert.equal(lineCell("2026-12-23", done, "2026-12-25").before, false);
  assert.equal(lineCell("2026-12-25", done, "2026-12-25").before, false);
});
