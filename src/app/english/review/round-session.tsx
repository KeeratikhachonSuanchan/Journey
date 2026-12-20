"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/spinner";
import { useT } from "@/lib/i18n/context";
import { isAccidentalRating } from "@/lib/patterns/session";
import {
  attemptCount,
  nextStep,
  progressCounts,
  type AnswerInput,
  type AnswerResult,
  type RoundAttempt,
  type RoundStep,
  type TodayRound,
} from "@/lib/round/progress";
import { BuildStep } from "./build-step";
import { DoneToday, RoundEnd, type SaveState } from "./round-end";
import { SentenceView } from "./sentence-view";
import { useAudio } from "./use-audio";
import { WordStep } from "./word-step";

/**
 * Plays today's round. Answers are kept here and sent to the server one at a
 * time, in order, without making the player wait. The next item always comes
 * from nextStep(), so a reload or another device resumes at the same place.
 */
export function RoundSession({
  round: initialRound,
  save,
}: {
  round: TodayRound;
  save: (input: AnswerInput) => Promise<AnswerResult>;
}) {
  const t = useT().english;
  // Snapshot the round at mount and never let it change. Saving revalidates
  // /english, and Next.js can re-render this page as a side effect; a fresh
  // prop must not swap the round (or the finished view) under the player.
  const [round] = useState(initialRound);
  const { plan } = round;
  const [attempts, setAttempts] = useState<RoundAttempt[]>(round.attempts);
  const attemptsRef = useRef(round.attempts);
  // `seq` keys each shown step, so a retried item gets a fresh screen.
  const [view, setView] = useState<{ step: RoundStep | null; seq: number }>(() => ({
    step: nextStep(plan, round.attempts),
    seq: 0,
  }));
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [final, setFinal] = useState<{ streak: number; total: number } | null>(null);
  const queueRef = useRef<AnswerInput[]>([]);
  const drainingRef = useRef(false);
  const failedRef = useRef(false);
  const pressedAtRef = useRef<number | null>(null);
  const { play, stop } = useAudio();

  /** False for a press that came too soon after the previous one (a double tap). */
  const guard = useCallback(() => {
    // Otherwise the pressed button keeps focus and Enter or Space presses it again.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const now = performance.now();
    if (isAccidentalRating(pressedAtRef.current, now)) return false;
    pressedAtRef.current = now;
    return true;
  }, []);

  const drain = useCallback(async () => {
    if (drainingRef.current) return;
    drainingRef.current = true;
    setSaveState("saving");
    try {
      while (queueRef.current.length > 0) {
        let result: AnswerResult;
        try {
          result = await save(queueRef.current[0]);
        } catch {
          // The answer stays first in line; "try again" resends it with the same attempt number.
          failedRef.current = true;
          setSaveState("failed");
          return;
        }
        if (result.status === "expired") {
          queueRef.current = [];
          setSaveState("expired");
          return;
        }
        queueRef.current.shift();
        if (result.finished && result.streak !== undefined && result.total !== undefined) {
          setFinal({ streak: result.streak, total: result.total });
        }
      }
      setSaveState("idle");
    } finally {
      drainingRef.current = false;
    }
  }, [save]);

  const retry = useCallback(() => {
    failedRef.current = false;
    void drain();
  }, [drain]);

  const answer = useCallback(
    (itemId: string, correct: boolean) => {
      const attemptNo = attemptCount(attemptsRef.current, itemId);
      const next = [...attemptsRef.current, { itemId, correct, at: new Date().toISOString() }];
      attemptsRef.current = next;
      setAttempts(next);
      queueRef.current.push({ day: round.day, itemId, attemptNo, correct });
      if (!failedRef.current) void drain();
    },
    [drain, round.day]
  );

  const advance = useCallback(() => {
    stop();
    setView((v) => ({ step: nextStep(plan, attemptsRef.current), seq: v.seq + 1 }));
  }, [plan, stop]);

  // A model sentence plays as it appears.
  useEffect(() => {
    const item = view.step?.item;
    if (item?.kind === "model") play(item.sentence.audioSrc);
  }, [view, play]);

  if (round.finished) return <DoneToday streak={round.streakBefore} total={round.totalBefore} />;

  if (saveState === "expired") {
    return (
      <Card>
        <CardContent className="space-y-3 py-8 text-center">
          <div className="text-sm text-muted-foreground">{t.roundExpired}</div>
          <a href="/english/review" className="inline-flex min-h-11 items-center text-sm underline">
            {t.roundReload}
          </a>
        </CardContent>
      </Card>
    );
  }

  const { step, seq } = view;
  if (!step) return <RoundEnd streakBefore={round.streakBefore} final={final} saveState={saveState} onRetry={retry} />;

  const { done, total } = progressCounts(plan, attempts);
  const item = step.item;
  const words = plan.items.filter((i) => i.kind === "word");

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {done}/{total}
          </span>
          {saveState === "saving" && <Spinner className="size-3 text-muted-foreground" />}
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(done / total) * 100}%` }} />
        </div>
      </div>

      {saveState === "failed" && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-destructive/40 px-3 py-1 text-sm">
          <span className="text-destructive">{t.saveFailed}</span>
          <Button variant="outline" className="h-11 shrink-0 px-4" onClick={retry}>
            {t.roundRetrySave}
          </Button>
        </div>
      )}

      <Card>
        <CardContent className="py-4">
          {item.kind === "word" && (
            <WordStep
              key={seq}
              item={item}
              heading={t.roundWordHeading(words.indexOf(item) + 1, words.length)}
              retry={step.retry}
              firstTime={attemptCount(attempts, item.id) === 0}
              guard={guard}
              onAnswer={(correct) => answer(item.id, correct)}
              onDone={advance}
            />
          )}
          {item.kind === "model" && (
            <div key={seq} className="flex flex-col items-center gap-4 py-2">
              <Badge>{t.newPattern}</Badge>
              <SentenceView sentence={item.sentence} onReplay={() => play(item.sentence.audioSrc)} />
              <Button
                className="h-11 w-full max-w-xs"
                onClick={() => {
                  if (!guard()) return;
                  answer(item.id, true);
                  advance();
                }}
              >
                {t.roundContinue}
              </Button>
            </div>
          )}
          {item.kind === "build" && (
            <BuildStep
              key={seq}
              item={item}
              retry={step.retry}
              guard={guard}
              play={play}
              onAnswer={(correct) => answer(item.id, correct)}
              onDone={advance}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
