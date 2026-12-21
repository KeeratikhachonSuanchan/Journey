"use client";

import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";

/** A word in large type with its part of speech and a button that reads it aloud. */
export function WordHeading({ word, pos, onSpeak }: { word: string; pos: string | null; onSpeak: () => void }) {
  const t = useT().english;
  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-1">
        {/* Balances the button, so the word stays centred. */}
        <span className="size-11 shrink-0" aria-hidden />
        <div className="text-3xl font-semibold tracking-tight">{word}</div>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 shrink-0 text-muted-foreground"
          aria-label={t.playWord}
          onClick={onSpeak}
        >
          <Volume2 className="size-5" />
        </Button>
      </div>
      {pos && <div className="text-sm text-muted-foreground">{pos}</div>}
    </div>
  );
}
