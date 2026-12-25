"use client";

import { useRouter } from "next/navigation";
import { addDays, parseISO } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { formatDate } from "@/lib/dates";
import { useT } from "@/lib/i18n/context";

/** One day back or forward, or any earlier day from the date in the middle. */
export function DateNav({ day, todayStr, label }: { day: string; todayStr: string; label: string }) {
  const t = useT().today;
  const router = useRouter();
  const isToday = day === todayStr;
  const hrefFor = (d: string) => (d === todayStr ? "/today" : `/today?date=${d}`);
  const step = (n: number) => hrefFor(formatDate(addDays(parseISO(day), n)));

  return (
    <>
      {!isToday && (
        <LinkButton href="/today" variant="outline" className="max-md:order-last">
          {t.backToToday}
        </LinkButton>
      )}
      <div className="flex items-center max-md:-ml-2">
        <LinkButton href={step(-1)} variant="ghost" size="icon" aria-label={t.prevDay}>
          <ChevronLeft />
        </LinkButton>
        {/* The browser's own date field lies over the label, so a tap opens its calendar. */}
        <label className="relative flex h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-input px-4 text-sm font-semibold transition-colors hover:bg-foreground/6 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
          <CalendarDays aria-hidden className="size-4.5 text-primary" />
          {label}
          <input
            type="date"
            aria-label={t.pickDay}
            value={day}
            min="2020-01-01"
            max={todayStr}
            onClick={(e) => {
              // On a computer a click only opens the calendar on the field's small icon.
              try {
                e.currentTarget.showPicker();
              } catch {
                // Not supported: the field still takes typing.
              }
            }}
            onChange={(e) => {
              if (e.target.value && e.target.validity.valid) router.push(hrefFor(e.target.value));
            }}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
        {isToday ? (
          <Button variant="ghost" size="icon" aria-label={t.nextDay} disabled>
            <ChevronRight />
          </Button>
        ) : (
          <LinkButton href={step(1)} variant="ghost" size="icon" aria-label={t.nextDay}>
            <ChevronRight />
          </LinkButton>
        )}
      </div>
    </>
  );
}
