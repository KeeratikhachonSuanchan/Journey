// Stored "yyyy-MM-dd" days as people read them. date-fns carries its own month
// and weekday names, so the server and the browser always print the same text;
// Intl can differ between the two.
import { format, parseISO } from "date-fns";
import { enUS, th } from "date-fns/locale";
import type { Locale } from "./i18n";

/** Any date-fns pattern, with names in the reader's language. */
export function dayText(day: string, locale: Locale, pattern: string): string {
  return format(parseISO(day), pattern, { locale: locale === "th" ? th : enUS });
}

/** "25 ธ.ค. 2026" */
export function dayLabel(day: string, locale: Locale): string {
  return dayText(day, locale, "d MMM yyyy");
}

/** "วันศุกร์ที่ 25 ธันวาคม", with the year when it isn't this year's. */
export function longDayLabel(day: string, locale: Locale, todayStr: string): string {
  const year = day.slice(0, 4) === todayStr.slice(0, 4) ? "" : " yyyy";
  return dayText(day, locale, locale === "th" ? `'วัน'EEEE'ที่' d MMMM${year}` : `EEEE d MMMM${year}`);
}
