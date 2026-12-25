export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { Fold } from "@/components/fold";
import { PageHeader } from "@/components/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { dayOfWeek, today } from "@/lib/dates";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";
import { aclNote, heroStats, nutrition, tips } from "./data";
import { FactList } from "./fact-list";
import { RunningPlan } from "./running-plan";
import { WeekSchedule } from "./week-schedule";

export const metadata: Metadata = {
  title: "Workout Plan | Journey",
};

export default async function WorkoutPage() {
  const dict = getDictionary(await getLocale());
  const mondayFirst = (dayOfWeek(today()) + 6) % 7;

  return (
    <div className="space-y-5">
      <PageHeader title={dict.nav.workout} />
      {/* The plans themselves are written in Thai whatever the interface language. */}
      <Tabs defaultValue="gym" className="gap-5" lang="th">
        <TabsList>
          <TabsTrigger value="gym">ยิม</TabsTrigger>
          <TabsTrigger value="running">วิ่งฮาล์ฟมาราธอน</TabsTrigger>
        </TabsList>

        <TabsContent value="gym" className="grid items-start gap-6 lg:grid-cols-[3fr_2fr] lg:gap-8">
          <WeekSchedule today={mondayFirst} />
          <div className="space-y-4">
            <p className="rounded-xl border-[1.5px] border-warning/50 px-5 py-4">{aclNote}</p>
            <Fold title="โภชนาการ" openOnWide>
              <FactList facts={nutrition} />
            </Fold>
            <Fold title="หลักการสำคัญ" openOnWide>
              <ul className="space-y-3.5">
                {tips.map((tip) => (
                  <li key={tip.lead} className="flex gap-3">
                    <span aria-hidden className="text-base">
                      {tip.emoji}
                    </span>
                    <div>
                      <h3 className="font-semibold">{tip.lead}</h3>
                      <p className="text-muted-foreground">{tip.rest}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Fold>
            <Fold title="ภาพรวมของแผน" sub="Dual Mode Plan v6, ธ.ค. 2026">
              <FactList facts={heroStats} />
            </Fold>
          </div>
        </TabsContent>

        <TabsContent value="running">
          <RunningPlan />
        </TabsContent>
      </Tabs>
    </div>
  );
}
