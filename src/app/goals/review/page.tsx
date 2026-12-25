export const dynamic = "force-dynamic";

import { addDays, parseISO } from "date-fns";
import { getWeeklyReview } from "../actions";
import { formatPeriodRange } from "../format-period";
import { weekSummary } from "../week-summary";
import { whyText } from "../why-text";
import { Meter } from "@/components/meter";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/dates";
import { dayText } from "@/lib/day-label";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function GoalsReviewPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const t = dict.goalsReview;
  const week = await getWeeklyReview();
  const { goals, checkIns } = weekSummary(week);
  // `weekEnd` is the Monday after; people read a week as Monday to Sunday.
  const sunday = formatDate(addDays(parseISO(week.weekEnd), -1));

  const titles = new Map([...week.goals, ...week.habits].map((item) => [item.id, item.title]));
  const misses = week.reflections
    .filter((r) => r.outcome === "missed" && (r.reason || r.reasonTag))
    .sort((a, b) => b.occurredOn.localeCompare(a.occurredOn));

  return (
    <div className="space-y-5">
      <PageHeader
        back={{ href: "/goals", label: dict.goals.title }}
        title={t.title}
        sub={formatPeriodRange(week.weekStart, sunday, locale)}
      />

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <Card>
          <CardTitle className="px-(--card-spacing)">{t.result}</CardTitle>
          <CardContent className="space-y-4">
            {[
              { label: t.goals, ...goals },
              { label: t.checkIns, ...checkIns },
            ].map(({ label, achieved, total }) => (
              <Meter
                key={label}
                label={label}
                value={total > 0 ? dict.common.outOf(achieved, total) : t.nothingYet}
                parts={total > 0 ? [{ share: achieved / total }] : []}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardTitle className="px-(--card-spacing)">{t.reasonsForMisses(misses.length)}</CardTitle>
          <CardContent>
            {misses.length === 0 ? (
              <p className="text-muted-foreground">{t.noMissedReasons}</p>
            ) : (
              <ul className="-my-1 divide-y">
                {misses.map((r) => (
                  <li key={r.id} className="py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <h3 className="text-base font-semibold">{titles.get(r.goalId ?? r.habitId ?? "")}</h3>
                      <span className="text-muted-foreground">{dayText(r.occurredOn, locale, "EEE d MMM")}</span>
                    </div>
                    <p>{whyText(r, dict)}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
