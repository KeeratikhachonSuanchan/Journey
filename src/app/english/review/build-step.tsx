"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { checkTiles, misplacedWords } from "@/lib/round/tiles";
import type { BuildItem } from "@/lib/round/progress";
import { FocusAction, FocusBody, MainAction } from "../focus-frame";
import { Verdict } from "../verdict";
import { SentenceView } from "./sentence-view";

const TILE =
  "tile min-h-11 cursor-pointer px-3.5 font-study text-lg leading-none font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-0.5";
const ROW = "flex flex-wrap content-start justify-center gap-x-2 gap-y-2.5";

/**
 * Build the sentence from word tiles, shown its Thai. Tiles are tracked by
 * index because the same word can appear twice. After Check: the player's own
 * sentence with the misplaced words crossed out, then the right one with its
 * picture and sound, and a nudge to say it aloud.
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
  const words = placed.map((i) => item.tiles[i]);

  function check() {
    if (result !== null || placed.length === 0 || !guard()) return;
    const correct = checkTiles(item.answer, words);
    setResult(correct);
    // Inside the tap, so the browser lets it play.
    play(item.sentence.audioSrc);
    onAnswer(correct);
  }

  if (result !== null) {
    const misplaced = misplacedWords(item.answer, words);
    return (
      <>
        <FocusBody className="gap-3">
          <Verdict right={result}>
            {result ? t.roundCorrect : misplaced.size > 0 ? t.roundMisplaced : t.roundMissing}
          </Verdict>
          {!result && (
            <p className="font-study text-lg leading-relaxed font-medium text-muted-foreground">
              {words.map((word, i) => (
                <span key={i}>
                  {misplaced.has(i) ? <s className="font-bold text-destructive decoration-2">{word}</s> : word}{" "}
                </span>
              ))}
            </p>
          )}
          <SentenceView sentence={item.sentence} onReplay={() => play(item.sentence.audioSrc)} />
          <p className="text-muted-foreground">{t.roundSayAloud}</p>
        </FocusBody>
        <FocusAction>
          <MainAction onPress={() => guard() && onDone()}>{t.roundNext}</MainAction>
        </FocusAction>
      </>
    );
  }

  return (
    <>
      <FocusBody className="gap-5">
        <div className="space-y-1">
          <div className="flex min-h-6 items-center justify-center gap-2 text-muted-foreground">
            {t.roundBuildPrompt}
            {retry && <Badge variant="secondary">{t.roundRetryBadge}</Badge>}
          </div>
          <div className="text-xl font-semibold">{item.sentence.th}</div>
        </div>

        {/* The unseen copy of every tile holds the height, so the words below never move. */}
        <div className="grid w-full border-y-[1.5px] py-3 *:col-start-1 *:row-start-1">
          <div aria-hidden className={cn(ROW, "invisible")}>
            {item.tiles.map((tile, i) => (
              <span key={i} className={cn(TILE, "inline-flex items-center")}>
                {tile}
              </span>
            ))}
          </div>
          {placed.length === 0 ? (
            <p className="self-center text-muted-foreground">{t.roundTapToPlace}</p>
          ) : (
            <div className={ROW}>
              {placed.map((tileIndex, at) => (
                <button
                  key={tileIndex}
                  type="button"
                  className={TILE}
                  onClick={() => setPlaced((p) => p.filter((_, i) => i !== at))}
                >
                  {item.tiles[tileIndex]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={ROW}>
          {item.tiles.map((tile, i) => {
            const used = placed.includes(i);
            return (
              <button
                key={i}
                type="button"
                className={cn(TILE, used && "pointer-events-none bg-border text-transparent opacity-50 shadow-none")}
                disabled={used}
                onClick={() => setPlaced((p) => (p.includes(i) ? p : [...p, i]))}
              >
                {tile}
              </button>
            );
          })}
        </div>
      </FocusBody>
      <FocusAction>
        <MainAction disabled={placed.length === 0} onPress={check}>
          {t.roundCheck}
        </MainAction>
      </FocusAction>
    </>
  );
}
