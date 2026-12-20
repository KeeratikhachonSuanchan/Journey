export const dynamic = "force-dynamic";

import { answerRoundItem, getTodayRound } from "./actions";
import { RoundSession } from "./round-session";
import { SectionNav } from "../section-nav";
import { Card, CardContent } from "@/components/ui/card";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function ReviewPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  // Creates today's round on the first visit of the day (this page is dynamic).
  const round = await getTodayRound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold tracking-tight">{dict.english.tabReview}</h1>
        <SectionNav active="review" t={dict.english} />
      </div>

      {round === null ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">{dict.english.noPatterns}</CardContent>
        </Card>
      ) : (
        // A finished round renders inside RoundSession too, so finishing it
        // mid-play cannot swap the end screen for a different component.
        <RoundSession round={round} save={answerRoundItem} />
      )}
    </div>
  );
}
