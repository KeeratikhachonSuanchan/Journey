"use client";

import { useT } from "@/lib/i18n/context";
import { lineCell, type WeekDay } from "@/lib/round/days";

/**
 * One week as seven stops, joined where the days were finished in a row. With
 * `draw`, the line runs up to today as it appears.
 */
export function WeekLine({ week, today, draw = false }: { week: WeekDay[]; today: string; draw?: boolean }) {
  const t = useT().english;
  const done = new Set(week.filter((d) => d.done).map((d) => d.day));

  return (
    <ol className="grid w-full grid-cols-7 text-xs text-muted-foreground">
      {week.map(({ day }, i) => {
        const cell = lineCell(day, done, today);
        const isToday = day === today;
        return (
          <li key={day} className="text-center">
            {t.weekdaysShort[i]}
            <span
              className="line-cell h-11 text-sm"
              data-before={cell.before || undefined}
              data-after={cell.after || undefined}
              data-soon={cell.soon || undefined}
              data-today={isToday || undefined}
              data-draw={(draw && isToday) || undefined}
            >
              <span
                className="station"
                data-state={cell.done ? "done" : isToday ? undefined : "open"}
                data-today={isToday || undefined}
              >
                <span className={cell.done || isToday ? "text-foreground" : undefined}>{Number(day.slice(8))}</span>
              </span>
              {cell.done && <span className="sr-only">{t.calendarStudied}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
