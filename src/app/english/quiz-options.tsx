"use client";

import { useEffect } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { QuizOption } from "@/lib/quiz/distractors";
import { isControl } from "./focus-frame";

/**
 * Four meanings to choose from, shared by the daily round and the vocabulary
 * test. Once `revealed`, the right one gets a tick and a wrong pick a cross.
 * Keys 1 to 4 pick too.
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
  useEffect(() => {
    if (revealed) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isControl(event.target) && !(event.target as Element).closest("button")) return;
      const option = /^[1-9]$/.test(event.key) ? options[Number(event.key) - 1] : undefined;
      if (option) onPick(option.cardId);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [options, revealed, onPick]);

  return (
    <div className="grid w-full gap-2.5">
      {options.map((option, i) => {
        const right = revealed && option.cardId === answerId;
        const wrong = revealed && option.cardId === picked && !right;
        return (
          <button
            key={option.cardId}
            type="button"
            aria-pressed={option.cardId === picked}
            onClick={() => onPick(option.cardId)}
            className={cn(
              "flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-input bg-tile px-4 py-2 text-left text-[1.0625rem] leading-snug font-medium transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
              !revealed && "hover:border-primary active:bg-muted",
              right && "border-success bg-success/10 font-semibold text-success",
              wrong && "border-destructive bg-destructive/10 font-semibold text-destructive",
              revealed && !right && !wrong && "opacity-50"
            )}
          >
            <kbd
              aria-hidden
              className="hidden size-6 shrink-0 place-items-center rounded-sm border font-sans text-xs text-muted-foreground md:grid"
            >
              {i + 1}
            </kbd>
            <span className="flex-1">{option.meaning}</span>
            {right && <Check aria-hidden className="size-5 shrink-0" />}
            {wrong && <X aria-hidden className="size-5 shrink-0" />}
          </button>
        );
      })}
    </div>
  );
}
