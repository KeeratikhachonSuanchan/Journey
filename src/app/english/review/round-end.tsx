"use client";

import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Spinner } from "@/components/spinner";
import { useT } from "@/lib/i18n/context";
import { missedItems, type RoundAttempt, type TodayRound } from "@/lib/round/progress";
import { FocusAction, FocusBody } from "../focus-frame";
import { SentenceRow, WordRow } from "../study-row";
import { useAudio } from "../use-audio";
import { WeekLine } from "../week-line";

export type SaveState = "idle" | "saving" | "failed" | "expired";

/**
 * The end of today's round, just played (`final` arrives once the server has
 * saved the last answer) or opened again later the same day.
 */
export function RoundEnd({
  round,
  attempts,
  final,
  saveState,
  onRetry,
}: {
  round: TodayRound;
  attempts: readonly RoundAttempt[];
  final: { streak: number; total: number } | null;
  saveState: SaveState;
  onRetry: () => void;
}) {
  const t = useT().english;
  const week = final ? round.week.map((d) => (d.day === round.day ? { ...d, done: true } : d)) : round.week;

  return (
    <>
      <FocusBody className="gap-6 py-6">
        <h1 className="text-2xl font-bold">{t.roundDone}</h1>
        {/* Holds back until the day counts, then draws the line up to it. */}
        <WeekLine key={final ? "counted" : "waiting"} week={week} today={round.day} draw={final !== null && !round.finished} />

        {final ? (
          <div>
            <div className="flex items-center justify-center gap-3 text-left">
              <span className="text-6xl font-bold text-primary tabular-nums">{final.streak}</span>
              <div className="leading-snug">
                <div className="text-lg font-semibold">{t.overviewStreakLabel}</div>
                <div className="text-muted-foreground">{t.roundTotalDays(final.total)}</div>
              </div>
            </div>
            <p className="mt-3 text-muted-foreground">{t.roundDoneToday}</p>
          </div>
        ) : saveState === "failed" ? (
          <div className="space-y-3">
            <p className="text-destructive">{t.saveFailed}</p>
            <Button onClick={onRetry}>{t.roundRetrySave}</Button>
          </div>
        ) : saveState === "saving" ? (
          <div role="status" className="flex items-center gap-2 text-muted-foreground">
            <Spinner className="size-4" />
            {t.roundSaving}
          </div>
        ) : (
          // Saved, but the reply carried no numbers: the server's view decides.
          <a href="/english/review" className="inline-flex min-h-11 items-center underline">
            {t.roundReload}
          </a>
        )}

        {final && <Missed round={round} attempts={attempts} />}
      </FocusBody>
      <FocusAction>
        <LinkButton href="/english" size="lg" variant={final ? "default" : "outline"} className="flex-1">
          {t.backToOverview}
        </LinkButton>
      </FocusAction>
    </>
  );
}

/** What to look at once more before leaving: everything first answered wrong. */
function Missed({ round, attempts }: { round: TodayRound; attempts: readonly RoundAttempt[] }) {
  const t = useT().english;
  const { play, playWord } = useAudio();
  const missed = missedItems(round.plan, attempts);
  if (missed.length === 0) return <p className="font-semibold text-success">{t.roundNoMiss}</p>;

  return (
    <section className="w-full rounded-xl bg-card px-5 pt-4 pb-2 text-left text-sm">
      <h2 className="text-[1.0625rem] font-semibold">{t.roundMissedHeading(missed.length)}</h2>
      <ul className="divide-y">
        {missed.map((item) => (
          <li key={item.id}>
            {item.kind === "word" ? (
              <WordRow
                word={item.word}
                pos={item.pos}
                meaning={item.meaning}
                onSpeak={() => playWord(item.cardId, item.word)}
              />
            ) : (
              <SentenceRow
                en={item.sentence.en}
                th={item.sentence.th}
                onSpeak={() => play(item.sentence.audioSrc)}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
