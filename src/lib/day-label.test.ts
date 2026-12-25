import assert from "node:assert/strict";
import { test } from "node:test";
import { dayLabel, longDayLabel } from "./day-label";

test("a short label carries the year", () => {
  assert.equal(dayLabel("2026-12-05", "th"), "5 ธ.ค. 2026");
  assert.equal(dayLabel("2026-12-05", "en"), "5 Dec 2026");
});

test("a long label names the weekday and leaves this year out", () => {
  assert.equal(longDayLabel("2026-12-25", "th", "2026-12-25"), "วันศุกร์ที่ 25 ธันวาคม");
  assert.equal(longDayLabel("2026-12-25", "en", "2026-12-25"), "Friday 25 December");
});

test("a long label of another year says which", () => {
  assert.equal(longDayLabel("2025-12-31", "th", "2026-01-01"), "วันพุธที่ 31 ธันวาคม 2025");
  assert.equal(longDayLabel("2025-12-31", "en", "2026-01-01"), "Wednesday 31 December 2025");
});
