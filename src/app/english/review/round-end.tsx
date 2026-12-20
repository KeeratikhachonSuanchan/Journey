"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/spinner";
import { useT } from "@/lib/i18n/context";

export type SaveState = "idle" | "saving" | "failed" | "expired";

function BackToOverview() {
  const t = useT().english;
  return (
    <div className="pt-2">
      <Link href="/english">
        <Button variant="outline" className="h-11 px-4">
          {t.backToOverview}
        </Button>
      </Link>
    </div>
  );
}

/** The end of today's round. The numbers appear only once the server has saved the last answer. */
export function RoundEnd({
  streakBefore,
  final,
  saveState,
  onRetry,
}: {
  streakBefore: number;
  final: { streak: number; total: number } | null;
  saveState: SaveState;
  onRetry: () => void;
}) {
  const t = useT().english;
  return (
    <Card>
      <CardContent className="space-y-3 py-8 text-center">
        <div className="text-lg font-semibold">{t.roundDone}</div>
        {final ? (
          <>
            <div className="text-2xl font-semibold text-primary">{t.roundStreakChange(streakBefore, final.streak)}</div>
            <div className="text-sm text-muted-foreground">{t.roundTotalDays(final.total)}</div>
          </>
        ) : saveState === "failed" ? (
          <div className="space-y-2">
            <div className="text-sm text-destructive">{t.saveFailed}</div>
            <Button className="h-11 px-4" onClick={onRetry}>
              {t.roundRetrySave}
            </Button>
          </div>
        ) : saveState === "saving" ? (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Spinner className="size-4" />
            {t.roundSaving}
          </div>
        ) : (
          // Saved, but the reply carried no numbers: the server's view decides.
          <a href="/english/review" className="inline-flex min-h-11 items-center text-sm underline">
            {t.roundReload}
          </a>
        )}
        <BackToOverview />
      </CardContent>
    </Card>
  );
}

/** Opening the round again after finishing it. */
export function DoneToday({ streak, total }: { streak: number; total: number }) {
  const t = useT().english;
  return (
    <Card>
      <CardContent className="space-y-2 py-8 text-center">
        <div className="text-lg font-semibold">{t.roundDone}</div>
        <div className="text-2xl font-semibold text-primary">{t.roundStreakNow(streak)}</div>
        <div className="text-sm text-muted-foreground">{t.roundTotalDays(total)}</div>
        <div className="text-sm text-muted-foreground">{t.roundDoneToday}</div>
        <BackToOverview />
      </CardContent>
    </Card>
  );
}
