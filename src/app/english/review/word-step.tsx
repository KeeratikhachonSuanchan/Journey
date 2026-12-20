"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";
import type { WordItem } from "@/lib/round/progress";
import { QuizOptions } from "../quiz-options";

const AUTO_ADVANCE_MS = 800;

/**
 * One four-choice question. A word never reviewed before is introduced first.
 * A right answer moves on by itself; a wrong one shows the right meaning and
 * waits for Next.
 */
export function WordStep({
  item,
  heading,
  retry,
  firstTime,
  guard,
  onAnswer,
  onDone,
}: {
  item: WordItem;
  heading: string;
  retry: boolean;
  /** No answer yet for this item, so the introduction may show. */
  firstTime: boolean;
  /** False when the press came too soon after the previous one. */
  guard: () => boolean;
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

  if (!introDone) {
    return (
      <div className="flex flex-col items-center gap-4 py-2 text-center">
        <Badge>{t.roundNewWord}</Badge>
        <div>
          <div className="text-3xl font-semibold tracking-tight">{item.word}</div>
          {item.pos && <div className="text-sm text-muted-foreground">{item.pos}</div>}
        </div>
        <div className="text-xl">{item.meaning}</div>
        {item.example && <div className="text-sm italic text-muted-foreground">{item.example}</div>}
        <Button className="h-11 w-full max-w-xs" onClick={() => guard() && setIntroDone(true)}>
          {t.roundContinue}
        </Button>
      </div>
    );
  }

  function pick(cardId: string) {
    if (picked !== null || !guard()) return;
    setPicked(cardId);
    onAnswer(cardId === item.cardId);
  }

  return (
    <div className="flex flex-col items-center gap-4 py-2 text-center">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>{heading}</span>
        {retry && <Badge variant="secondary">{t.roundRetryBadge}</Badge>}
      </div>
      <div>
        <div className="text-3xl font-semibold tracking-tight">{item.word}</div>
        {item.pos && <div className="text-sm text-muted-foreground">{item.pos}</div>}
      </div>
      <QuizOptions
        options={item.options}
        answerId={item.cardId}
        picked={picked}
        revealed={picked !== null}
        onPick={pick}
      />
      {picked !== null && !correct && (
        <Button className="h-11 w-full max-w-xs" onClick={() => guard() && onDone()}>
          {t.roundNext}
        </Button>
      )}
    </div>
  );
}
