"use client";

import { useCallback, useRef } from "react";
import {
  acceptAttempt,
  roundFinished,
  type AnswerInput,
  type AnswerResult,
  type RoundAttempt,
  type TodayRound,
} from "@/lib/round/progress";
import { RoundSession } from "../round-session";

const SAVE_DELAY_MS = 300;
const FINAL = { streak: 4, total: 10 };

/**
 * The real round screen with a pretend server: answers are kept in memory and
 * scored the way answerRoundItem scores them. With `failOnce`, the third save
 * throws once, to show the retry path.
 */
export function RoundPreview({ round, failOnce }: { round: TodayRound; failOnce: boolean }) {
  const attemptsRef = useRef<RoundAttempt[]>(round.attempts);
  const callsRef = useRef(0);
  const failedRef = useRef(false);

  const save = useCallback(
    async (input: AnswerInput): Promise<AnswerResult> => {
      await new Promise((resolve) => setTimeout(resolve, SAVE_DELAY_MS));
      callsRef.current += 1;
      if (failOnce && !failedRef.current && callsRef.current === 3) {
        failedRef.current = true;
        throw new Error("preview: this save fails once");
      }

      const item = round.plan.items.find((i) => i.id === input.itemId);
      const accepted =
        item !== undefined && input.day === round.day && acceptAttempt(attemptsRef.current, input.itemId, input.attemptNo);
      if (accepted) {
        // A model sentence has nothing to get wrong.
        const correct = item.kind === "model" ? true : input.correct;
        attemptsRef.current = [...attemptsRef.current, { itemId: input.itemId, correct, at: new Date().toISOString() }];
      }
      const finished = roundFinished(round.plan, attemptsRef.current);
      const status = accepted ? "saved" : "ignored";
      return finished ? { status, finished, ...FINAL } : { status, finished };
    },
    [round, failOnce]
  );

  return <RoundSession round={round} save={save} />;
}
