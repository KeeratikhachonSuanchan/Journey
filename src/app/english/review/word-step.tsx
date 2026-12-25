"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/lib/i18n/context";
import type { WordItem } from "@/lib/round/progress";
import { FocusAction, FocusBody, MainAction } from "../focus-frame";
import { QuizOptions } from "../quiz-options";
import { Verdict } from "../verdict";
import { WordHeading } from "../word-heading";

const AUTO_ADVANCE_MS = 800;

/**
 * One four-choice question. A word never reviewed before is introduced first.
 * A right answer moves on by itself; a wrong one shows the right meaning and
 * waits for Next.
 */
export function WordStep({
  item,
  retry,
  firstTime,
  guard,
  onSpeak,
  onAnswer,
  onDone,
}: {
  item: WordItem;
  retry: boolean;
  /** No answer yet for this item, so the introduction may show. */
  firstTime: boolean;
  /** False when the press came too soon after the previous one. */
  guard: () => boolean;
  /** Reads the word aloud. */
  onSpeak: () => void;
  onAnswer: (correct: boolean) => void;
  onDone: () => void;
}) {
  const t = useT().english;
  const [introDone, setIntroDone] = useState(!(item.showIntro && firstTime));
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked === item.cardId;

  useEffect(() => {
    if (picked === null || !correct) return;
    const timer = setTimeout(onDone, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [picked, correct, onDone]);

  const pick = useCallback(
    (cardId: string) => {
      if (picked !== null || !guard()) return;
      setPicked(cardId);
      onAnswer(cardId === item.cardId);
    },
    [picked, guard, onAnswer, item.cardId]
  );

  if (!introDone) {
    return (
      <>
        <FocusBody>
          <Badge variant="outline" className="border-primary text-primary">
            {t.roundNewWord}
          </Badge>
          <WordHeading word={item.word} pos={item.pos} onSpeak={onSpeak} />
          <div className="text-xl font-semibold">{item.meaning}</div>
          {item.example && <div className="font-study text-lg text-muted-foreground">{item.example}</div>}
        </FocusBody>
        <FocusAction>
          <MainAction onPress={() => guard() && setIntroDone(true)}>{t.roundContinue}</MainAction>
        </FocusAction>
      </>
    );
  }

  return (
    <>
      <FocusBody>
        <div className="flex min-h-6 items-center gap-2 text-muted-foreground">
          {t.roundWordPrompt}
          {retry && <Badge variant="secondary">{t.roundRetryBadge}</Badge>}
        </div>
        <WordHeading word={item.word} pos={item.pos} onSpeak={onSpeak} />
      </FocusBody>
      <div className="px-5">
        <QuizOptions
          options={item.options}
          answerId={item.cardId}
          picked={picked}
          revealed={picked !== null}
          onPick={pick}
        />
      </div>
      <FocusAction>
        {picked !== null &&
          (correct ? <Verdict right /> : <MainAction onPress={() => guard() && onDone()}>{t.roundNext}</MainAction>)}
      </FocusAction>
    </>
  );
}
