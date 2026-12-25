import assert from "node:assert/strict";
import { test } from "node:test";
import { weekSummary } from "./week-summary";

const goal = (status: "open" | "achieved" | "partial" | "missed") => ({ status });
const checkIn = (outcome: "achieved" | "partial" | "missed") => ({ habitId: "h", outcome });

test("goals count by their status, not by how often they were reviewed", () => {
  const { goals } = weekSummary({
    goals: [goal("achieved"), goal("open"), goal("partial")],
    // The achieved goal was reviewed twice this week.
    reflections: [
      { habitId: null, outcome: "achieved" },
      { habitId: null, outcome: "achieved" },
    ],
  });
  assert.deepEqual(goals, { achieved: 1, total: 3 });
});

test("check-ins count this week's to-do reflections", () => {
  const { checkIns } = weekSummary({
    goals: [],
    reflections: [checkIn("achieved"), checkIn("missed"), checkIn("achieved"), { habitId: null, outcome: "achieved" }],
  });
  assert.deepEqual(checkIns, { achieved: 2, total: 3 });
});
