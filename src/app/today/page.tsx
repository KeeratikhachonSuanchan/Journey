export const dynamic = "force-dynamic";

import { getTodayData } from "../goals/actions";
import { TodayReviewList } from "./today-review-list";
import { DateNav } from "./date-nav";
import { TestLineReminderButton } from "./test-line-reminder-button";
import { ReminderTimeForm } from "./reminder-time-form";
import { getReminderTime } from "./actions";
import { Fold } from "@/components/fold";
import { PageHeader } from "@/components/page-header";
import { todayStr } from "@/lib/dates";
import { longDayLabel } from "@/lib/day-label";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const locale = await getLocale();
  const t = getDictionary(locale).today;
  const { date } = await searchParams;
  const dateParam = Array.isArray(date) ? date[0] : date;
  const [data, reminderTime] = await Promise.all([
    getTodayData(dateParam),
    getReminderTime(),
  ]);
  const day = data.todayStr;
  const realToday = todayStr();

  return (
    <div className="space-y-6">
      <PageHeader title={day === realToday ? t.title : t.pastTitle}>
        <DateNav day={day} todayStr={realToday} label={longDayLabel(day, locale, realToday)} />
      </PageHeader>
      <TodayReviewList
        key={day}
        activeHabits={data.activeHabits}
        existingReflections={data.todayReflections}
        todayStr={day}
        goalTitleMap={data.goalTitleMap}
      >
        <Fold title={t.reminder} sub={reminderTime ? t.reminderAt(reminderTime) : t.reminderOff}>
          <div className="space-y-4">
            <ReminderTimeForm initialTime={reminderTime} />
            <TestLineReminderButton />
          </div>
        </Fold>
      </TodayReviewList>
    </div>
  );
}
