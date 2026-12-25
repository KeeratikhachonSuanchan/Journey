import { dayLabel, dayText } from "@/lib/day-label";
import { getDictionary, type Locale } from "@/lib/i18n";

/** A goal's dates, saying each month and year only once: "1–31 ธ.ค. 2026". */
export function formatPeriodRange(
  periodStart: string | null,
  periodEnd: string | null,
  locale: Locale
): string {
  const t = getDictionary(locale).goals;
  if (!periodStart) return periodEnd ? t.periodUntil(dayLabel(periodEnd, locale)) : "";
  if (!periodEnd) return t.periodFrom(dayLabel(periodStart, locale));

  const end = dayLabel(periodEnd, locale);
  if (periodStart === periodEnd) return end;
  if (periodStart.slice(0, 7) === periodEnd.slice(0, 7)) return `${dayText(periodStart, locale, "d")}–${end}`;
  if (periodStart.slice(0, 4) === periodEnd.slice(0, 4)) return `${dayText(periodStart, locale, "d MMM")} – ${end}`;
  return `${dayLabel(periodStart, locale)} – ${end}`;
}
