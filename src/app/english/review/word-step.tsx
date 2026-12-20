"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import type { WordItem } from "@/lib/round/progress";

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
      <div className="grid w-full gap-2 sm:grid-cols-2">
        {item.options.map((option) => {
          const isAnswer = option.cardId === item.cardId;
          const isPicked = option.cardId === picked;
          return (
            <Button
              key={option.cardId}
              variant="outline"
              className={cn(
                "h-auto min-h-12 whitespace-normal px-3 py-2 text-base",
                // The outline variant sets its own dark and hover colours; each needs overriding.
                picked !== null &&
                  isAnswer &&
                  "border-success bg-success/15 text-success hover:bg-success/15 hover:text-success dark:border-success dark:bg-success/15 dark:hover:bg-success/15",
                isPicked &&
                  !isAnswer &&
                  "border-destructive bg-destructive/15 text-destructive hover:bg-destructive/15 hover:text-destructive dark:border-destructive dark:bg-destructive/15 dark:hover:bg-destructive/15"
              )}
              aria-pressed={isPicked}
              onClick={() => pick(option.cardId)}
            >
              {option.meaning}
            </Button>
          );
        })}
      </div>
      {picked !== null && !correct && (
        <Button className="h-11 w-full max-w-xs" onClick={() => guard() && onDone()}>
          {t.roundNext}
        </Button>
      )}
    </div>
  );
}
