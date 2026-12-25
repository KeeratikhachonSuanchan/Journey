export const dynamic = "force-dynamic";

import { getEnglishOverview } from "./actions";
import { DayActivityCard } from "./day-activity-card";
import { ProgressCard } from "./progress-card";
import { RoadmapSection } from "./roadmap-section";
import { RoundCard } from "./round-card";
import { SectionNav } from "./section-nav";
import { StudyCalendar } from "./study-calendar";
import { PageHeader } from "@/components/page-header";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function EnglishPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[]; day?: string | string[] }>;
}) {
  const locale = await getLocale();
  const t = getDictionary(locale).english;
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
        }).format(new Date(y, m - 1, d))
      );

  return (
    <div className="space-y-5">
      <PageHeader title={t.title} />
      <SectionNav active="overview" t={t} />

      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-x-12">
        <div className="space-y-6">
          <RoundCard streak={streak} totalDays={totalDays} status={todayStatus} t={t} />
          <StudyCalendar calendar={calendar} locale={locale} t={t} />
        </div>
        <div className="space-y-6">
          <DayActivityCard day={day} title={dayTitle} isToday={isToday} />
          <ProgressCard progress={progress} test={vocabTest.oxford} t={t} />
        </div>
        <RoadmapSection checkedToday={checkedToday} phaseStreaks={phaseStreaks} className="lg:col-span-2" />
      </div>
    </div>
  );
}
