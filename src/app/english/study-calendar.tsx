import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { monthParam, shiftMonth } from "@/lib/round/days";
import type { OverviewCalendar } from "./actions";

const NAV = "inline-flex size-11 items-center justify-center rounded-lg hover:bg-muted";

/**
 * One month, Monday first: a full dot under each completed day, a hollow one
 * under a day with some practice that doesn't count, a ring around today.
 * Tapping a day shows its practice below (`?day=YYYY-MM-DD`). Server-rendered;
 * months change through `?month=YYYY-MM`.
 */
export function StudyCalendar({
  calendar,
  locale,
  t,
}: {
  calendar: OverviewCalendar;
  locale: Locale;
  t: Dictionary["english"];
}) {
  const { year, monthIndex, weeks, studied, active, selected, todayStr, isCurrentMonth } = calendar;
  const completed = new Set(studied);
  const practised = new Set(active);
  // Gregorian calendar in Thai too, so the year reads 2026 rather than 2569.
  const intlLocale = locale === "th" ? "th-TH-u-ca-gregory" : "en-US";
  const title = new Intl.DateTimeFormat(intlLocale, { month: "long", year: "numeric" }).format(new Date(year, monthIndex, 1));
  const dayName = new Intl.DateTimeFormat(intlLocale, { day: "numeric", month: "long" });
  // The shown day stays shown while months change.
  const href = (m: { year: number; monthIndex: number }, day = selected) =>
    `/english?month=${monthParam(m.year, m.monthIndex)}&day=${day}`;

  return (
    <Card>
      <CardContent className="space-y-2 py-3">
        <div className="flex items-center justify-between">
          <Link href={href(shiftMonth(year, monthIndex, -1))} scroll={false} aria-label={t.calendarPrev} className={NAV}>
            <ChevronLeft className="size-5" />
          </Link>
          <div className="font-semibold">{title}</div>
          {isCurrentMonth ? (
            <span className="size-11" aria-hidden="true" />
          ) : (
            <Link href={href(shiftMonth(year, monthIndex, 1))} scroll={false} aria-label={t.calendarNext} className={NAV}>
              <ChevronRight className="size-5" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-7 text-center">
          {t.weekdaysShort.map((d, i) => (
            <div key={i} className="pb-1 text-xs text-muted-foreground">
              {d}
            </div>
          ))}
          {weeks.flat().map((day, i) => {
            if (day === null) return <div key={`pad-${i}`} />;
            const isDone = completed.has(day);
            const isPractised = !isDone && practised.has(day);
            const isToday = day === todayStr;
            const isFuture = day > todayStr;
            const isSelected = day === selected;
            const cell = (
              <>
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full text-sm tabular-nums",
                    isToday && "ring-2 ring-primary",
                    isSelected && "bg-primary text-primary-foreground",
                    isSelected && isToday && "ring-offset-2 ring-offset-card",
                    isFuture && "text-muted-foreground/50"
                  )}
                >
                  {Number(day.slice(8))}
                </span>
                <span
                  className={cn(
                    "size-2 rounded-full",
                    isDone && "bg-primary",
                    isPractised && "border-2 border-primary",
                    !isDone && !isPractised && !isFuture && "border border-muted-foreground/40"
                  )}
                />
              </>
            );
            const status = isDone ? `, ${t.calendarStudied}` : isPractised ? `, ${t.calendarActive}` : "";
            if (isFuture) {
              return (
                <div key={day} className="flex flex-col items-center gap-1 py-1">
                  {cell}
                </div>
              );
            }
            return (
              <Link
                key={day}
                href={href({ year, monthIndex }, day)}
                scroll={false}
                aria-label={t.calendarShowDay(dayName.format(new Date(year, monthIndex, Number(day.slice(8))))) + status}
                aria-current={isSelected ? "true" : undefined}
                className="flex flex-col items-center gap-1 rounded-lg py-1 hover:bg-muted"
              >
                {cell}
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
