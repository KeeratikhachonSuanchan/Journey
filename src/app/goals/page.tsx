export const dynamic = "force-dynamic";

import { getGoalsList } from "./actions";
import { GoalsSection, HabitsSection } from "./goals-list";
import { PageHeader } from "@/components/page-header";
import { LinkButton } from "@/components/ui/link-button";
import { todayStr } from "@/lib/dates";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function GoalsPage() {
  const dict = getDictionary(await getLocale());
  const { goals, habits } = await getGoalsList();

  return (
    <div className="space-y-6">
      <PageHeader title={dict.goals.title}>
        <LinkButton href="/goals/review" variant="outline">
          {dict.goalsReview.title}
        </LinkButton>
      </PageHeader>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <GoalsSection goals={goals} todayStr={todayStr()} />
        <HabitsSection habits={habits} goals={goals} />
      </div>
    </div>
  );
}
