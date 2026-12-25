export const dynamic = "force-dynamic";

import { answerRoundItem, getTodayRound } from "./actions";
import { RoundSession } from "./round-session";
import { SectionNav } from "../section-nav";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function ReviewPage() {
  // Creates today's round on the first visit of the day (this page is dynamic).
  const round = await getTodayRound();

  // A finished round renders inside RoundSession too, so finishing it mid-play
  // cannot swap the end screen for a different component.
  if (round) return <RoundSession round={round} save={answerRoundItem} />;

  const t = getDictionary(await getLocale()).english;
  return (
    <div className="space-y-5">
      <PageHeader title={t.title} />
      <SectionNav t={t} />
      <Card>
        <CardContent className="py-4 text-center text-muted-foreground">{t.noPatterns}</CardContent>
      </Card>
    </div>
  );
}
