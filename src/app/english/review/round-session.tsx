"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";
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
import { cn } from "@/lib/utils";
import { FocusAction, FocusBody, FocusFrame, MainAction } from "../focus-frame";
import { SaveFailed } from "../save-failed";
import { useAudio } from "../use-audio";
import { usePressGuard } from "@/components/use-press-guard";
import { BuildStep } from "./build-step";
import { RoundEnd, type SaveState } from "./round-end";
import { SentenceView } from "./sentence-view";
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
  const { play, playWord, stop } = useAudio();
  const guard = usePressGuard();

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

  // A model sentence or a word plays as it appears.
  useEffect(() => {
    const item = view.step?.item;
    if (item?.kind === "model") play(item.sentence.audioSrc);
    if (item?.kind === "word") playWord(item.cardId, item.word);
  }, [view, play, playWord]);

  if (saveState === "expired") {
    return (
      <FocusFrame>
        <FocusBody>
          <p>{t.roundExpired}</p>
        </FocusBody>
        <FocusAction>
          {/* A full load, not a client navigation: the round has to be read afresh. */}
          <a href="/english/review" className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
            {t.roundReload}
          </a>
        </FocusAction>
      </FocusFrame>
    );
  }

  const { step, seq } = view;
  if (round.finished || !step) {
    return (
      <FocusFrame>
        <RoundEnd
          round={round}
          attempts={attempts}
          final={round.finished ? { streak: round.streakBefore, total: round.totalBefore } : final}
          saveState={saveState}
          onRetry={retry}
        />
      </FocusFrame>
    );
  }

  const item = step.item;

  return (
    <FocusFrame
      progress={progressCounts(plan, attempts)}
      notice={saveState === "failed" && <SaveFailed onRetry={retry} />}
    >
      {item.kind === "word" && (
        <WordStep
          key={seq}
          item={item}
          retry={step.retry}
          firstTime={attemptCount(attempts, item.id) === 0}
          guard={guard}
          onSpeak={() => playWord(item.cardId, item.word)}
          onAnswer={(correct) => answer(item.id, correct)}
          onDone={advance}
        />
      )}
      {item.kind === "model" && (
        <Fragment key={seq}>
          <FocusBody>
            <Badge variant="outline" className="border-primary text-primary">
              {t.newPattern}
            </Badge>
            <SentenceView sentence={item.sentence} onReplay={() => play(item.sentence.audioSrc)} />
          </FocusBody>
          <FocusAction>
            <MainAction
              onPress={() => {
                if (!guard()) return;
                answer(item.id, true);
                advance();
              }}
            >
              {t.roundContinue}
            </MainAction>
          </FocusAction>
        </Fragment>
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
    </FocusFrame>
  );
}
