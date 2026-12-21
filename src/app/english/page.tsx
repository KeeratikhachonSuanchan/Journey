export const dynamic = "force-dynamic";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getEnglishOverview } from "./actions";
import { SectionNav } from "./section-nav";
import { StudyCalendar } from "./study-calendar";
import { DayActivityCard } from "./day-activity-card";
import { RoadmapSection } from "./roadmap-section";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function EnglishPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[]; day?: string | string[] }>;
}) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const t = dict.english;
  const { month, day: dayParam } = await searchParams;
  const { progress, streak, totalDays, todayStatus, calendar, day, vocabTest, phaseStreaks, checkedToday } =
    await getEnglishOverview(
      typeof month === "string" ? month : undefined,
      typeof dayParam === "string" ? dayParam : undefined
    );

  // Formatted here, not in the client card, so server and browser never disagree.
  const isToday = day.day === calendar.todayStr;
  const [y, m, d] = day.day.split("-").map(Number);
  const dayTitle = isToday
    ? t.dayToday
    : t.dayOn(
        new Intl.DateTimeFormat(locale === "th" ? "th-TH-u-ca-gregory" : "en-US", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(new Date(y, m - 1, d))
      );

  const statPct = (n: number) => (progress.total > 0 ? Math.round((n / progress.total) * 100) : 0);
  const stats = [
    { label: t.mastered, value: progress.mastered },
    { label: t.learning, value: progress.learning },
    { label: t.notStarted, value: progress.notStarted },
  ];
  const roundLabel = { none: t.overviewStart, started: t.overviewResume, finished: t.overviewFinished }[todayStatus];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold tracking-tight">{t.title}</h1>
        <SectionNav active="overview" t={t} />
      </div>

      {/* Hero: the streak, the days completed, and today's round */}
      <Card className="border-primary/25 bg-primary/5">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-4xl font-semibold font-mono tabular-nums text-primary">{streak}</span>
            <span className="text-sm font-medium">{t.overviewStreakLabel}</span>
            <span className="text-sm text-muted-foreground">· {t.roundTotalDays(totalDays)}</span>
          </div>
          <Link href="/english/review">
            <Button className="h-11 px-4" variant={todayStatus === "finished" ? "outline" : "default"}>
              {roundLabel}
            </Button>
          </Link>
        </CardContent>
      </Card>

      <StudyCalendar calendar={calendar} locale={locale} t={t} />
      <DayActivityCard day={day} title={dayTitle} isToday={isToday} />

      {/* How many Oxford 3000 words are known, from the vocabulary test */}
      <Link
        href="/english/test"
        className="flex min-h-11 items-center justify-between gap-3 rounded-xl border px-4 py-2 text-sm hover:bg-muted"
      >
        <span>
          {vocabTest.oxford.estimate
            ? t.vocabTestKnown(vocabTest.oxford.estimate.known, vocabTest.oxford.total)
            : t.vocabTestStart}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-primary">
          {vocabTest.oxford.estimate && t.vocabTestContinue}
          <ChevronRight className="size-4" />
        </span>
      </Link>

      {/* Progress */}
      <section>
        <h2 className="text-lg font-semibold mb-3">{t.progress}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Card>
            <CardContent className="py-4">
              <div className="text-xs text-muted-foreground">{t.totalPatterns}</div>
              <div className="text-2xl font-semibold font-mono tabular-nums">{progress.total}</div>
            </CardContent>
          </Card>
          {stats.map((s) => (
            <Card key={s.label}>
              <CardContent className="py-4">
                <div className="text-xs text-muted-foreground">{s.label}</div>
                <div className="text-2xl font-semibold font-mono tabular-nums">{s.value}</div>
                <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${statPct(s.value)}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <RoadmapSection checkedToday={checkedToday} phaseStreaks={phaseStreaks} />
    </div>
  );
}
