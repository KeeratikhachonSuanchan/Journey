"use client";

import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/spinner";
import { cn } from "@/lib/utils";
import { SceneArt } from "@/components/scene/scene";
import { submitPatternReview, type PatternCard } from "../actions";
import { useT } from "@/lib/i18n/context";
import { isAccidentalRating } from "@/lib/patterns/session";
import type { ReviewResult } from "@/db/schema";

const RESULTS: { key: ReviewResult; shortcut: string }[] = [
  { key: "again", shortcut: "1" },
  { key: "hard", shortcut: "2" },
  { key: "good", shortcut: "3" },
  { key: "easy", shortcut: "4" },
];

export function ReviewSession({
  cards: initialCards,
  dueTotal,
}: {
  cards: PatternCard[];
  dueTotal: number;
}) {
  const t = useT().english;
  const router = useRouter();
  // Snapshot the queue at mount and never let it change again. submitPatternReview
  // revalidates /english (so the dashboard picks up the new box), but Next.js can refresh a *shared ancestor*
  // of the current route as a side effect of that — which would otherwise
  // silently swap this prop for a freshly-fetched `cards` array mid-session,
  // making cards[index] resolve to a different word right after answering.
  const [cards] = useState(initialCards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [results, setResults] = useState<ReviewResult[]>([]);
  const [error, setError] = useState(false);
  const [isPending, startTransition] = useTransition();
  // Guards against answering the same card twice — e.g. a fast double-tap or
  // a duplicate touch/click event firing before React re-renders and removes
  // these buttons — which would otherwise advance `index` by 2 and skip a
  // card the user never actually saw.
  const answeredIndexRef = useRef(-1);
  const ratedAtRef = useRef<number | null>(null);

  const current = cards[index];
  const done = index >= cards.length;
  // A new pattern is shown in full straight away; there is nothing to recall yet.
  const revealed = current ? current.isIntro || flipped : false;

  // A missing file or blocked autoplay only means silence, never a stuck card.
  function playAudio(src: string) {
    const audio = (audioRef.current ??= new Audio());
    audio.pause();
    audio.src = src;
    audio.play().catch(() => {});
  }

  useEffect(() => {
    if (current?.isIntro) playAudio(current.audioSrc);
    return () => audioRef.current?.pause();
  }, [current]);

  function flip() {
    if (!current || current.isIntro) return;
    // Played here, inside the tap, so browsers allow it.
    if (!flipped) playAudio(current.audioSrc);
    else audioRef.current?.pause();
    setFlipped(!flipped);
  }

  function answer(result: ReviewResult) {
    if (!current) return;
    // Otherwise the clicked button keeps focus and Space would press it again.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if (answeredIndexRef.current === index) return;
    const now = performance.now();
    if (isAccidentalRating(ratedAtRef.current, now)) return;
    ratedAtRef.current = now;
    answeredIndexRef.current = index;
    const { patternId, sentenceId } = current;
    // Advance immediately — the write happens in the background, so there's
    // no per-card network wait (the `cards` snapshot above is what keeps
    // this safe even if the route refreshes in the background).
    startTransition(async () => {
      try {
        await submitPatternReview(patternId, sentenceId, result);
      } catch {
        setError(true);
      }
    });
    setResults((prev) => [...prev, result]);
    setFlipped(false);
    setHintShown(false);
    setIndex((i) => i + 1);
  }

  useEffect(() => {
    if (done) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.repeat) return;
      if (e.code === "Space") {
        // A focused button or link keeps its own Space behaviour.
        if (e.target instanceof Element && e.target.closest("button, a")) return;
        e.preventDefault();
        flip();
        return;
      }
      if (!revealed) return;
      const match = RESULTS.find((r) => r.shortcut === e.key);
      if (match) answer(match.key);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped, index, done]);

  if (done) {
    const summary = RESULTS.map((r) => ({
      key: r.key,
      count: results.filter((res) => res === r.key).length,
    }));

    return (
      <Card>
        <CardContent className="space-y-4 py-8 text-center">
          <div className="text-lg font-semibold">{t.sessionDone}</div>
          <div className="text-sm text-muted-foreground">{t.sessionSummary(results.length)}</div>
          <div className="flex justify-center gap-2 flex-wrap">
            {summary.map((s) => (
              <Badge key={s.key} variant="secondary">
                {t[s.key]}: {s.count}
              </Badge>
            ))}
          </div>
          <div className="flex justify-center gap-2 pt-2">
            {dueTotal > cards.length && (
              <Button variant="default" onClick={() => router.refresh()}>
                {t.reviewMore}
              </Button>
            )}
            <Link href="/english">
              <Button variant="outline">{t.backToOverview}</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const remaining = cards.length - index;
  const progressPct = (index / cards.length) * 100;

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{t.remaining(remaining)}</span>
          <div className="flex items-center gap-1.5">
            {/* The card itself already advanced — this just acknowledges the
                background save from the *previous* answer, so it never blocks
                moving to the next word. */}
            {isPending && <Spinner className="size-3 text-muted-foreground" />}
            {error && <span className="text-destructive">{t.saveFailed}</span>}
          </div>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <Card
        role="button"
        tabIndex={0}
        onClick={flip}
        className={cn("min-h-64 select-none", !current.isIntro && "cursor-pointer")}
      >
        <CardContent className="flex min-h-64 flex-col items-center justify-center gap-4 py-6 text-center">
          {current.isIntro && <Badge>{t.newPattern}</Badge>}

          {!revealed ? (
            <>
              <div className="text-2xl font-semibold leading-relaxed">{current.th}</div>
              <div className="text-xs text-muted-foreground">{t.sayItFirst}</div>
              {hintShown ? (
                <div
                  className="rounded-lg bg-muted px-3 py-1.5 text-sm"
                  // The second tap of a double tap lands here; it must not reveal.
                  onClick={(e) => e.stopPropagation()}
                >
                  {current.frame}
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setHintShown(true);
                  }}
                >
                  {t.showPattern}
                </Button>
              )}
            </>
          ) : (
            <>
              <div className="w-full max-w-md overflow-hidden rounded-xl">
                <SceneArt scene={current.scene} label={current.en} />
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-semibold tracking-tight">
                  {current.frame.split("___").map((part, i) => (
                    <Fragment key={i}>
                      {i > 0 && <span className="text-primary">{current.slots[i - 1]}</span>}
                      {part}
                    </Fragment>
                  ))}
                </div>
                <div className="text-sm text-muted-foreground">{current.th}</div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  playAudio(current.audioSrc);
                }}
              >
                <Volume2 />
                {t.replayAudio}
              </Button>
              <div className="w-full rounded-lg bg-muted px-3 py-1.5 text-sm">{current.frame}</div>
              {current.vocab.map((v) => (
                <div key={v.word} className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{v.word}</span> = {v.meaning}
                </div>
              ))}
            </>
          )}
        </CardContent>
      </Card>

      {revealed && (
        <div className="grid grid-cols-4 gap-2">
          <Button
            variant="destructive"
            className="h-12 flex-col gap-0.5"
            onClick={() => answer("again")}
          >
            {t.again}
          </Button>
          <Button
            variant="outline"
            className="h-12 flex-col gap-0.5 border-warning/40 text-warning hover:bg-warning/10"
            onClick={() => answer("hard")}
          >
            {t.hard}
          </Button>
          <Button variant="default" className="h-12 flex-col gap-0.5" onClick={() => answer("good")}>
            {t.good}
          </Button>
          <Button
            variant="outline"
            className={cn("h-12 flex-col gap-0.5 border-success/40 text-success hover:bg-success/10")}
            onClick={() => answer("easy")}
          >
            {t.easy}
          </Button>
        </div>
      )}
    </div>
  );
}
