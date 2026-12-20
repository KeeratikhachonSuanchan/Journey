"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { QuizOption } from "@/lib/quiz/distractors";

// The outline variant sets its own dark and hover colours; each needs overriding.
const RIGHT =
  "border-success bg-success/15 text-success hover:bg-success/15 hover:text-success dark:border-success dark:bg-success/15 dark:hover:bg-success/15";
const WRONG =
  "border-destructive bg-destructive/15 text-destructive hover:bg-destructive/15 hover:text-destructive dark:border-destructive dark:bg-destructive/15 dark:hover:bg-destructive/15";

/**
 * Four meanings to choose from, shared by the daily round and the vocabulary
 * test. Once `revealed`, the right one turns green and a wrong pick red. One
 * column on a narrow screen.
 */
export function QuizOptions({
  options,
  answerId,
  picked,
  revealed,
  onPick,
}: {
  options: QuizOption[];
  answerId: string;
  picked: string | null;
  revealed: boolean;
  onPick: (cardId: string) => void;
}) {
  return (
    <div className="grid w-full gap-2 sm:grid-cols-2">
      {options.map((option) => {
        const isAnswer = option.cardId === answerId;
        const isPicked = option.cardId === picked;
        return (
          <Button
            key={option.cardId}
            variant="outline"
            className={cn(
              "h-auto min-h-12 whitespace-normal px-3 py-2 text-base",
              revealed && isAnswer && RIGHT,
              isPicked && !isAnswer && WRONG
            )}
            aria-pressed={isPicked}
            onClick={() => onPick(option.cardId)}
          >
            {option.meaning}
          </Button>
        );
      })}
    </div>
  );
}
