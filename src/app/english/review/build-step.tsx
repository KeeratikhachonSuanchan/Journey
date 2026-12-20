"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import { checkTiles } from "@/lib/round/tiles";
import type { BuildItem } from "@/lib/round/progress";
import { SentenceView } from "./sentence-view";

/**
 * Build the sentence from word tiles, shown its Thai. Tiles are tracked by
 * index because the same word can appear twice. After Check: right or wrong,
 * the full sentence with picture and audio, and a nudge to say it aloud.
 */
export function BuildStep({
  item,
  retry,
  guard,
  play,
  onAnswer,
  onDone,
}: {
  item: BuildItem;
  retry: boolean;
  guard: () => boolean;
  play: (src: string) => void;
  onAnswer: (correct: boolean) => void;
  onDone: () => void;
}) {
  const t = useT().english;
  const [placed, setPlaced] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);

  function check() {
    if (result !== null || placed.length === 0 || !guard()) return;
    const correct = checkTiles(
      item.answer,
      placed.map((i) => item.tiles[i])
    );
    setResult(correct);
    // Inside the tap, so the browser lets it play.
    play(item.sentence.audioSrc);
    onAnswer(correct);
  }

  if (result !== null) {
    return (
      <div className="flex flex-col items-center gap-4 py-2 text-center">
        <div className={cn("text-lg font-semibold", result ? "text-success" : "text-destructive")}>
          {result ? t.roundCorrect : t.roundNotQuite}
        </div>
        <SentenceView sentence={item.sentence} onReplay={() => play(item.sentence.audioSrc)} />
        <div className="text-sm text-muted-foreground">{t.roundSayAloud}</div>
        <Button className="h-11 w-full max-w-xs" onClick={() => guard() && onDone()}>
          {t.roundNext}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-2 text-center">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>{t.roundBuildPrompt}</span>
        {retry && <Badge variant="secondary">{t.roundRetryBadge}</Badge>}
      </div>
      <div className="text-xl font-semibold leading-relaxed">{item.sentence.th}</div>

      <div className="flex min-h-14 w-full flex-wrap items-center justify-center gap-2 rounded-lg border border-dashed p-2">
        {placed.length === 0 ? (
          <span className="text-sm text-muted-foreground">{t.roundTapToPlace}</span>
        ) : (
          placed.map((tileIndex, at) => (
            <Button
              key={`${tileIndex}-${at}`}
              variant="secondary"
              className="h-11 px-3 text-base"
              onClick={() => setPlaced((p) => p.filter((_, i) => i !== at))}
            >
              {item.tiles[tileIndex]}
            </Button>
          ))
        )}
      </div>

      <div className="flex w-full flex-wrap justify-center gap-2">
        {item.tiles.map((tile, i) => {
          const used = placed.includes(i);
          return (
            <Button
              key={i}
              variant="outline"
              className={cn("h-11 px-3 text-base", used && "invisible")}
              disabled={used}
              onClick={() => setPlaced((p) => (p.includes(i) ? p : [...p, i]))}
            >
              {tile}
            </Button>
          );
        })}
      </div>

      <Button className="h-11 w-full max-w-xs" disabled={placed.length === 0} onClick={check}>
        {t.roundCheck}
      </Button>
    </div>
  );
}
