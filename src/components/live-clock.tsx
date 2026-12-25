"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/context";
import { BANGKOK_TZ } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function LiveClock({ className }: { className?: string }) {
  const locale = useLocale();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // Live clock synced to the real clock — must update from an effect/timer,
    // there is no other source of truth to render from.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    // Holds its place until the clock starts, so nothing beside it jumps.
    return <div className={cn("h-6 w-44", className)} />;
  }

  // Gregorian year in Thai too, like every other date in the app.
  const intlLocale = locale === "th" ? "th-TH-u-ca-gregory" : "en-US";

  const dateStr = new Intl.DateTimeFormat(intlLocale, {
    timeZone: BANGKOK_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);

  const timeStr = new Intl.DateTimeFormat(intlLocale, {
    timeZone: BANGKOK_TZ,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);

  return (
    <div className={cn("flex items-center gap-2 text-sm whitespace-nowrap text-muted-foreground tabular-nums", className)}>
      <span>{dateStr}</span>
      <span>{timeStr}</span>
    </div>
  );
}
