export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getGoalDetail } from "../actions";
import { DeleteGoalButton } from "../delete-dialogs";
import { summarizeDaysOfWeek } from "../format-days";
import { formatPeriodRange } from "../format-period";
import { ReflectGoalDialog } from "../reflect-goal-dialog";
import { whyText } from "../why-text";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { todayStr } from "@/lib/dates";
import { dayLabel } from "@/lib/day-label";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default async function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { id } = await params;
  const { goal, reflections, linkedHabits, childGoals } = await getGoalDetail(id);
  if (!goal) notFound();

  const hasParts = linkedHabits.length > 0 || childGoals.length > 0;

  return (
    <div className="space-y-5">
      <PageHeader
        back={{ href: "/goals", label: dict.goals.title }}
        title={goal.title}
        sub={
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <StatusBadge status={goal.status} />
            <span>{formatPeriodRange(goal.periodStart, goal.periodEnd, locale)}</span>
            <span>{dict.enums.domain[goal.domain]}</span>
          </div>
        }
      >
        <ReflectGoalDialog goalId={goal.id} goalTitle={goal.title} todayStr={todayStr()} variant="default" />
        <DeleteGoalButton id={goal.id} title={goal.title} />
      </PageHeader>

      <div className={cn("grid items-start gap-4 lg:gap-6", hasParts && "lg:grid-cols-2")}>
        <Card>
          <CardTitle className="px-(--card-spacing)">{dict.goals.reflectionHistory(reflections.length)}</CardTitle>
          <CardContent>
            {reflections.length === 0 ? (
              <p className="text-muted-foreground">{dict.goals.noReflectionsYet}</p>
            ) : (
              <ul className="-my-1 divide-y">
                {reflections.map((r) => {
                  const why = whyText(r, dict);
                  return (
                    <li key={r.id} className="py-3">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <StatusBadge status={r.outcome} />
                        <span className="text-muted-foreground">{dayLabel(r.occurredOn, locale)}</span>
                      </div>
                      {why && <p className="mt-1.5 text-base">{why}</p>}
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {hasParts && (
          <div className="grid gap-4 lg:gap-6">
            {linkedHabits.length > 0 && (
              <Card>
                <CardTitle className="px-(--card-spacing)">{dict.goals.linkedHabits(linkedHabits.length)}</CardTitle>
                <CardContent>
                  <ul className="-my-1 divide-y">
                    {linkedHabits.map((habit) => {
                      const days = summarizeDaysOfWeek(habit.daysOfWeek, dict);
                      return (
                        <li key={habit.id} className="flex flex-wrap items-baseline gap-x-3 py-2.5">
                          <span className="text-base">{habit.title}</span>
                          <span className="text-muted-foreground">
                            {habit.cadence === "daily" && days ? days : dict.enums.cadence[habit.cadence]}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            )}
            {childGoals.length > 0 && (
              <Card>
                <CardTitle className="px-(--card-spacing)">{dict.goals.childGoals(childGoals.length)}</CardTitle>
                <CardContent>
                  <ul className="-my-1 divide-y">
                    {childGoals.map((child) => (
                      <li key={child.id}>
                        <Link
                          href={`/goals/${child.id}`}
                          className="flex min-h-12 items-center justify-between gap-3 py-2 hover:text-primary"
                        >
                          <span>
                            <span className="block text-base">{child.title}</span>
                            <span className="block text-muted-foreground">
                              {formatPeriodRange(child.periodStart, child.periodEnd, locale)}
                            </span>
                          </span>
                          {child.status === "open" ? (
                            <ChevronRight aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
                          ) : (
                            <StatusBadge status={child.status} />
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
