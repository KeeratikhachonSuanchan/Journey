import { Check } from "lucide-react";
import { LinkButton } from "@/components/ui/link-button";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export type RoundStatus = "none" | "started" | "finished";

/** The streak, the days completed, and the one thing to do now. On /english and the dashboard. */
export function RoundCard({
  streak,
  totalDays,
  status,
  t,
}: {
  streak: number;
  totalDays: number;
  status: RoundStatus;
  t: Dictionary["english"];
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-6xl leading-none font-bold">{streak}</span>
        <div className="leading-snug">
          <div className="text-lg leading-snug font-semibold">{t.overviewStreakLabel}</div>
          <div className="text-sm text-muted-foreground">{t.roundTotalDays(totalDays)}</div>
        </div>
      </div>
      {status === "finished" ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <p className="flex items-center gap-2 font-semibold text-success">
            <Check aria-hidden className="size-5" strokeWidth={3} />
            {t.overviewFinished}
          </p>
          <LinkButton href="/english/review" variant="outline">
            {t.overviewSeeResult}
          </LinkButton>
        </div>
      ) : (
        <LinkButton href="/english/review" size="lg" className="w-full">
          {status === "started" ? t.overviewResume : t.overviewStart}
        </LinkButton>
      )}
    </div>
  );
}
