import type { Goal, Reflection } from "@/db/schema";

/** The week's two figures, the same on the dashboard and in the weekly review. */
export function weekSummary({
  goals,
  reflections,
}: {
  goals: Pick<Goal, "status">[];
  reflections: Pick<Reflection, "habitId" | "outcome">[];
}) {
  const checkIns = reflections.filter((r) => r.habitId);
  return {
    goals: { achieved: goals.filter((g) => g.status === "achieved").length, total: goals.length },
    checkIns: { achieved: checkIns.filter((r) => r.outcome === "achieved").length, total: checkIns.length },
  };
}
