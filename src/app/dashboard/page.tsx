export const dynamic = "force-dynamic";

import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { getEnglishToday } from "../english/actions";
import { RoundCard } from "../english/round-card";
import { WeekLine } from "../english/week-line";
import { getFinanceData } from "../finance/actions";
import { BucketMeters } from "../finance/bucket-summary";
import { getWeeklyReview, getTodayData } from "../goals/actions";
import { weekSummary } from "../goals/week-summary";
import { SectionCard } from "./section-card";
import { LiveClock } from "@/components/live-clock";
import { Meter } from "@/components/meter";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { LinkButton } from "@/components/ui/link-button";
import { monthStart, today } from "@/lib/dates";
import { computeBucketSummary } from "@/lib/finance";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

const SHOWN_TODOS = 5;
const SHOWN_GOALS = 5;

export default async function DashboardPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const t = dict.dashboard;
  const [english, financeData, week, todayData] = await Promise.all([
    getEnglishToday(),
    getFinanceData(monthStart(today())),
    getWeeklyReview(),
    getTodayData(),
  ]);

  const loggedIds = new Set(todayData.todayReflections.map((r) => r.habitId));
  const todos = todayData.activeHabits;
  const pending = todos.filter((h) => !loggedIds.has(h.id));

  const { goals, checkIns } = weekSummary(week);
  // Open goals are the ones still to work on.
  const goalsShown = [...week.goals]
    .sort((a, b) => Number(b.status === "open") - Number(a.status === "open"))
    .slice(0, SHOWN_GOALS);

  const buckets = computeBucketSummary(
    financeData.transactions,
    financeData.categories,
    financeData.budget
  );

  return (
    <div className="space-y-5">
      <PageHeader title={t.title}>
        <LiveClock className="lg:hidden" />
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <div className="grid gap-4 lg:gap-6">
          <SectionCard line="english" title={dict.nav.english} href="/english">
            <div className="space-y-4">
              <RoundCard streak={english.streak} totalDays={english.totalDays} status={english.status} t={dict.english} />
              <WeekLine week={english.week} today={english.todayStr} />
            </div>
          </SectionCard>

          <SectionCard line="today" title={t.todayCard} href="/today">
            <div className="space-y-4">
              {todos.length === 0 ? (
                <p className="text-muted-foreground">{t.todayNone}</p>
              ) : pending.length === 0 ? (
                <p className="flex items-center gap-2 text-base font-semibold text-success">
                  <Check aria-hidden className="size-5" strokeWidth={3} />
                  {t.todayLogged}
                </p>
              ) : (
                <div>
                  <p className="text-base font-semibold">{t.todayLeft(pending.length, todos.length)}</p>
                  <ul className="mt-1 text-base">
                    {pending.slice(0, SHOWN_TODOS).map((h) => (
                      <li key={h.id} className="flex items-baseline gap-2.5 py-1">
                        <span aria-hidden className="size-3 shrink-0 translate-y-px rounded-full border-2 border-input" />
                        {h.title}
                      </li>
                    ))}
                  </ul>
                  {pending.length > SHOWN_TODOS && (
                    <p className="text-muted-foreground">{t.todayMore(pending.length - SHOWN_TODOS)}</p>
                  )}
                </div>
              )}
              {checkIns.total > 0 && (
                <Meter
                  label={t.checkInsAchieved}
                  value={dict.common.outOf(checkIns.achieved, checkIns.total)}
                  parts={[{ share: checkIns.achieved / checkIns.total }]}
                />
              )}
            </div>
          </SectionCard>
        </div>

        <div className="grid gap-4 lg:gap-6">
          <SectionCard line="goals" title={t.goalsCard} href="/goals">
            {goals.total === 0 ? (
              <EmptyState text={t.noGoalsThisWeek} href="/goals" action={t.createGoal} />
            ) : (
              <>
                <Meter
                  label={t.goalsAchieved}
                  value={dict.common.outOf(goals.achieved, goals.total)}
                  parts={[{ share: goals.achieved / goals.total }]}
                />
                <ul className="mt-2 divide-y">
                  {goalsShown.map((goal) => (
                    <li key={goal.id}>
                      <Link
                        href={`/goals/${goal.id}`}
                        className="flex min-h-12 items-center justify-between gap-3 py-2 hover:text-primary"
                      >
                        <span className="text-base">{goal.title}</span>
                        {goal.status === "open" ? (
                          <ChevronRight aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
                        ) : (
                          <StatusBadge status={goal.status} />
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/goals/review"
                  className="-mb-2 inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t.weeklyReview}
                  <ChevronRight aria-hidden className="size-4" />
                </Link>
              </>
            )}
          </SectionCard>

          <SectionCard line="finance" title={t.budgetCard} href="/finance">
            {financeData.budget ? (
              <BucketMeters buckets={buckets} />
            ) : (
              <EmptyState text={t.noBudgetSet} href="/finance" action={t.setUpBudget} />
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ text, href, action }: { text: string; href: string; action: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-muted-foreground">{text}</p>
      <LinkButton href={href} variant="outline">
        {action}
      </LinkButton>
    </div>
  );
}
