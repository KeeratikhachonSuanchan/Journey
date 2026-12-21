"use client";

import { Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Locale } from "@/lib/i18n";
import { useLocale, useT } from "@/lib/i18n/context";
import type { DayActivity } from "@/lib/round/day-activity";
import { pick, roadmapPhases } from "./roadmap-data";
import { useAudio } from "./use-audio";

const MISSED = "border-warning/40 bg-warning/10 text-warning";

/**
 * One day's practice, laid out to study again: each word and sentence with its
 * meaning and sound, first-time misses marked, the test's unknown words, and
 * the Roadmap items ticked.
 */
export function DayActivityCard({ day, title, isToday }: { day: DayActivity; title: string; isToday: boolean }) {
  const t = useT().english;
  const locale = useLocale();
  const { play, playWord } = useAudio();
  const empty = !day.words.length && !day.sentences.length && !day.test && !day.roadmap.length;
  const roundLine = { finished: t.dayRoundFinished, started: t.dayRoundStarted, none: null }[day.round];

  return (
    <Card>
      <CardContent className="space-y-5 py-4">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {roundLine && <div className="text-sm text-muted-foreground">{roundLine}</div>}
        </div>

        {empty && <p className="text-sm text-muted-foreground">{isToday ? t.dayEmptyToday : t.dayEmpty}</p>}

        {day.words.length > 0 && (
          <section className="space-y-1">
            <h3 className="text-sm font-semibold">{t.dayWords(day.words.length)}</h3>
            <ul className="divide-y">
              {day.words.map((w) => (
                <li key={w.cardId} className="py-2">
                  <div className="flex flex-wrap items-center gap-x-1">
                    <span className="font-medium">{w.word}</span>
                    {w.pos && <span className="text-sm text-muted-foreground">({w.pos})</span>}
                    <Speak label={t.playWord} onClick={() => playWord(w.cardId, w.word)} />
                    {w.missed && (
                      <Badge variant="outline" className={MISSED}>
                        {t.dayMissed}
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm">{w.meaning}</div>
                  {w.example && <div className="text-sm italic text-muted-foreground">{w.example}</div>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {day.sentences.length > 0 && (
          <section className="space-y-1">
            <h3 className="text-sm font-semibold">{t.daySentences(day.sentences.length)}</h3>
            <ul className="divide-y">
              {day.sentences.map((s) => (
                <li key={s.sentenceId} className="flex items-start gap-1 py-2">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{s.en}</div>
                    <div className="text-sm text-muted-foreground">{s.th}</div>
                    {s.missed && (
                      <Badge variant="outline" className={`mt-1 ${MISSED}`}>
                        {t.dayMissed}
                      </Badge>
                    )}
                  </div>
                  <Speak label={t.playSentence} onClick={() => play(s.audioSrc)} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {day.test && (
          <section className="space-y-1">
            <h3 className="text-sm font-semibold">{t.dayTest}</h3>
            <div className="text-sm">{t.dayTestLine(day.test.tested, day.test.known)}</div>
            {day.test.unknown.length > 0 && (
              <details>
                <summary className="flex min-h-11 cursor-pointer items-center text-sm text-primary">
                  {t.dayTestUnknown(day.test.unknown.length)}
                </summary>
                <ul className="divide-y">
                  {day.test.unknown.map((w) => (
                    <li key={w.cardId} className="flex flex-wrap items-center gap-x-1 py-1">
                      <span className="font-medium">{w.word}</span>
                      <Speak label={t.playWord} onClick={() => playWord(w.cardId, w.word)} />
                      <span className="text-sm text-muted-foreground">{w.meaning}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        )}

        {day.roadmap.length > 0 && (
          <section className="space-y-1">
            <h3 className="text-sm font-semibold">{t.dayRoadmap}</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {day.roadmap.map((key) => (
                <li key={key}>{roadmapLabel(key, locale)}</li>
              ))}
            </ul>
          </section>
        )}
      </CardContent>
    </Card>
  );
}

function Speak({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="-my-2 size-11 shrink-0 text-muted-foreground"
      aria-label={label}
      onClick={onClick}
    >
      <Volume2 />
    </Button>
  );
}

function roadmapLabel(key: string, locale: Locale): string {
  const [phaseKey, itemKey] = key.split(".");
  const item = roadmapPhases.find((p) => p.key === phaseKey)?.items.find((i) => i.key === itemKey);
  return item ? pick(item.label, locale) : key;
}
