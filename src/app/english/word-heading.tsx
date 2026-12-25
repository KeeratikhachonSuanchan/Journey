"use client";

import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";

/** A word in large type with its part of speech and a button that reads it aloud. */
export function WordHeading({ word, pos, onSpeak }: { word: string; pos: string | null; onSpeak: () => void }) {
  const t = useT().english;
  return (
    <div className="flex max-w-full flex-col items-center">
      <div className="max-w-full font-study text-[clamp(2.125rem,10vw,2.75rem)] leading-tight font-bold wrap-anywhere">
        {word}
      </div>
      {pos && <div className="text-muted-foreground">{pos}</div>}
      <Button variant="ghost" className="mt-1 text-primary" aria-label={t.playWord} onClick={onSpeak}>
        <Volume2 />
        {t.listen}
      </Button>
    </div>
  );
}
