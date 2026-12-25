// Which days count as studied, the two numbers shown on /english, the month grid
// of the calendar, and the line that joins the days. Dates are "yyyy-MM-dd"
// strings in Bangkok time.
import { addDays, parseISO } from "date-fns";
import { formatDate, weekStart } from "../dates";
import { computeStreak } from "../streak";

/**
 * Days before the first daily round count from the old review and Roadmap logs,
 * so past study is kept without rewriting history. From the first round on,
 * only finished rounds count.
 */
export function countedDays(input: {
  legacyDays: Iterable<string>;
  finishedRoundDays: Iterable<string>;
  firstRoundDay: string | null;
}): Set<string> {
  const days = new Set(input.finishedRoundDays);
  for (const day of input.legacyDays) {
    if (input.firstRoundDay === null || day < input.firstRoundDay) days.add(day);
  }
  return days;
}

/** `anchor` comes from today() in src/lib/dates.ts. */
export function streakSummary(days: ReadonlySet<string>, anchor: Date): { streak: number; total: number } {
  return { streak: computeStreak(days, anchor), total: days.size };
}

/** Monday-first weeks of seven cells; cells outside the month are null. */
export function monthGrid(year: number, monthIndex: number): (string | null)[][] {
  const lead = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const length = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= length; d++) cells.push(formatDate(new Date(year, monthIndex, d)));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** "YYYY-MM" from the URL; anything malformed or after the current month means the current month. */
export function parseMonthParam(param: string | undefined, today: Date): { year: number; monthIndex: number } {
  const current = { year: today.getFullYear(), monthIndex: today.getMonth() };
  const match = /^(\d{4})-(\d{2})$/.exec(param ?? "");
  if (!match) return current;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) return current;
  if (year * 12 + monthIndex > current.year * 12 + current.monthIndex) return current;
  return { year, monthIndex };
}

/** "YYYY-MM-DD" from the URL; anything malformed, impossible or after today means today. */
export function parseDayParam(param: string | undefined, todayStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(param ?? "");
  if (!match) return todayStr;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  const real = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return real && param! <= todayStr ? param! : todayStr;
}

export function shiftMonth(year: number, monthIndex: number, delta: number): { year: number; monthIndex: number } {
  const total = year * 12 + monthIndex + delta;
  return { year: Math.floor(total / 12), monthIndex: ((total % 12) + 12) % 12 };
}

export function monthParam(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

export type WeekDay = { day: string; done: boolean };

/** The seven days, Monday first, of the week that holds `day`. */
export function weekOf(day: string, done: ReadonlySet<string>): WeekDay[] {
  const monday = weekStart(parseISO(day));
  return Array.from({ length: 7 }, (_, i) => {
    const d = formatDate(addDays(monday, i));
    return { day: d, done: done.has(d) };
  });
}

/**
 * How a day joins its neighbours on the line: `before` and `after` when it runs
 * on to the previous or next day. `soon` marks the stretch from yesterday to
 * an unfinished today, which is drawn dashed until the round is finished.
 */
export type LineCell = { done: boolean; before: boolean; after: boolean; soon: boolean };

export function lineCell(day: string, done: ReadonlySet<string>, todayStr: string): LineCell {
  const date = parseISO(day);
  const next = formatDate(addDays(date, 1));
  const isDone = done.has(day);
  const isToday = day === todayStr;
  const before = (isDone || isToday) && done.has(formatDate(addDays(date, -1)));
  const after = isDone && (done.has(next) || next === todayStr);
  return { done: isDone, before, after, soon: isToday ? before && !isDone : after && !done.has(next) };
}
