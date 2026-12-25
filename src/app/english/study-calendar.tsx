import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { lineCell, monthParam, shiftMonth } from "@/lib/round/days";
import type { OverviewCalendar } from "./actions";

const NAV = "inline-flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/6 hover:text-foreground";

/**
 * One month, Monday first, drawn as a metro line: a ring for each completed
 * day, joined to its neighbours, and a dashed stretch up to today until the
 * round is finished. A dotted ring is a day with some practice that doesn't
 * count. Tapping a day shows its practice (`?day=YYYY-MM-DD`). Server-rendered;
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
    <section aria-label={t.calendarTitle}>
      <div className="flex items-center justify-between">
        <h2 className="text-[1.0625rem] font-semibold">{title}</h2>
        <div className="-mr-2 flex">
          <Link href={href(shiftMonth(year, monthIndex, -1))} scroll={false} aria-label={t.calendarPrev} className={NAV}>
            <ChevronLeft className="size-5" />
          </Link>
          {isCurrentMonth ? (
            <span aria-hidden className={cn(NAV, "pointer-events-none opacity-35")}>
              <ChevronRight className="size-5" />
            </span>
          ) : (
            <Link href={href(shiftMonth(year, monthIndex, 1))} scroll={false} aria-label={t.calendarNext} className={NAV}>
              <ChevronRight className="size-5" />
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-7 overflow-x-clip text-center text-sm">
        {t.weekdaysShort.map((d, i) => (
          <div key={i} className="pb-1 text-xs text-muted-foreground">
            {d}
          </div>
        ))}
        {weeks.flat().map((day, i) => {
          if (day === null) return <div key={`pad-${i}`} />;
          const { done, before, after, soon } = lineCell(day, completed, todayStr);
          const partly = !done && practised.has(day);
          const isToday = day === todayStr;
          const isFuture = day > todayStr;
          // Today is what shows when nothing was picked, so it keeps its own ring.
          const isSelected = day === selected && !isToday;
          const cell = {
            className: cn("line-cell h-11", isFuture && "text-muted-foreground"),
            "data-before": before || undefined,
            "data-after": after || undefined,
            "data-soon": soon || undefined,
            "data-today": isToday || undefined,
          };
          const station = (
            <span
              className="station"
              data-state={done ? "done" : partly ? "partly" : undefined}
              data-today={isToday || undefined}
              data-selected={isSelected || undefined}
            >
              {Number(day.slice(8))}
            </span>
          );
          if (isFuture) {
            return (
              <div key={day} {...cell}>
                {station}
              </div>
            );
          }
          const status = done ? `, ${t.calendarStudied}` : partly ? `, ${t.calendarActive}` : "";
          return (
            <Link
              key={day}
              href={href({ year, monthIndex }, day)}
              scroll={false}
              aria-label={t.calendarShowDay(dayName.format(new Date(year, monthIndex, Number(day.slice(8))))) + status}
              aria-current={day === selected ? "true" : undefined}
              {...cell}
            >
              {station}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
