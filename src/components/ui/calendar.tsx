"use client";

import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  format,
} from "date-fns";
import { enUS, th } from "date-fns/locale";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/context";

export function Calendar({
  selected,
  onSelect,
  month,
  onMonthChange,
}: {
  selected?: Date;
  onSelect: (date: Date) => void;
  month: Date;
  onMonthChange: (date: Date) => void;
}) {
  const t = useT().common;
  const locale = useLocale();
  const dfnsLocale = locale === "th" ? th : enUS;

  const gridStart = startOfWeek(startOfMonth(month));
  const gridEnd = endOfWeek(endOfMonth(month));
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  const weekDayLabels = days
    .slice(0, 7)
    .map((d) => format(d, "EEEEEE", { locale: dfnsLocale }));

  return (
    <div className="w-79 p-3">
      <div className="mb-2 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t.prevMonth}
          onClick={() => onMonthChange(subMonths(month, 1))}
        >
          <ChevronLeftIcon />
        </Button>
        <span className="font-semibold">
          {format(month, "MMMM yyyy", { locale: dfnsLocale })}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t.nextMonth}
          onClick={() => onMonthChange(addMonths(month, 1))}
        >
          <ChevronRightIcon />
        </Button>
      </div>

      <div className="grid grid-cols-7">
        {weekDayLabels.map((label, i) => (
          <div
            key={i}
            className="flex h-8 items-center justify-center text-xs text-muted-foreground"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const inMonth = isSameMonth(day, month);
          const isSelected = selected && isSameDay(day, selected);

          if (!inMonth) {
            return <div key={day.toISOString()} className="h-10" />;
          }

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelect(day)}
              className={cn(
                "mx-auto size-10 cursor-pointer rounded-full text-sm tabular-nums transition-colors",
                !isSelected && "hover:bg-muted",
                isSelected && "bg-primary font-semibold text-primary-foreground",
                !isSelected && isToday(day) && "font-bold ring-2 ring-foreground ring-inset"
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
