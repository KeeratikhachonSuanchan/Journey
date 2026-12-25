"use client";

import { Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Locale } from "@/lib/i18n";
import { useLocale, useT } from "@/lib/i18n/context";
import type { DayActivity } from "@/lib/round/day-activity";
import { pick, roadmapPhases } from "./roadmap-data";
import { SentenceRow, WordRow } from "./study-row";
import { useAudio } from "./use-audio";

const missedFirst = <T extends { missed: boolean }>(items: T[]) =>
  [...items].sort((a, b) => Number(b.missed) - Number(a.missed));

/**
 * One day's practice, laid out to study again: words, sentences and the test's
 * unknown words, each behind its own tab with its sound, the ones first
 * answered wrong on top, and the Roadmap items ticked.
 */
export function DayActivityCard({ day, title, isToday }: { day: DayActivity; title: string; isToday: boolean }) {
  const t = useT().english;
  const locale = useLocale();
  const { play, playWord } = useAudio();
  const empty = !day.words.length && !day.sentences.length && !day.test && !day.roadmap.length;

  const parts = [
    day.words.length > 0 && {
      key: "words",
      label: t.dayWords(day.words.length),
      body: (
        <ul className="divide-y">
          {missedFirst(day.words).map((w) => (
            <li key={w.cardId}>
              <WordRow {...w} onSpeak={() => playWord(w.cardId, w.word)} />
            </li>
          ))}
        </ul>
      ),
    },
    day.sentences.length > 0 && {
      key: "sentences",
      label: t.daySentences(day.sentences.length),
      body: (
        <ul className="divide-y">
          {missedFirst(day.sentences).map((s) => (
            <li key={s.sentenceId}>
              <SentenceRow en={s.en} th={s.th} missed={s.missed} onSpeak={() => play(s.audioSrc)} />
            </li>
          ))}
        </ul>
      ),
    },
    day.test && {
      key: "test",
      label: t.dayTest(day.test.tested),
      body: (
        <>
          <p className="font-semibold">{t.dayTestLine(day.test.tested, day.test.known)}</p>
          {day.test.unknown.length > 0 && (
            <>
              <p className="text-muted-foreground">{t.dayTestUnknown(day.test.unknown.length)}</p>
              <ul className="divide-y">
                {day.test.unknown.map((w) => (
                  <li key={w.cardId}>
                    <WordRow word={w.word} meaning={w.meaning} onSpeak={() => playWord(w.cardId, w.word)} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      ),
    },
  ].filter((part) => part !== false && part !== null);

  return (
    <Card>
      <CardContent className="space-y-3">
        <div>
          <h2 className="text-[1.0625rem] font-semibold">{title}</h2>
          {/* A finished round is already on the calendar; only an open one needs saying. */}
          {day.round === "started" && <p className="text-warning">{t.dayRoundStarted}</p>}
          {empty && <p className="text-muted-foreground">{isToday ? t.dayEmptyToday : t.dayEmpty}</p>}
        </div>

        {parts.length === 1 && (
          <section>
            <h3 className="font-semibold text-muted-foreground">{parts[0].label}</h3>
            {parts[0].body}
          </section>
        )}
        {parts.length > 1 && (
          // A new day starts on its first tab.
          <Tabs key={day.day} defaultValue={parts[0].key}>
            <TabsList className="w-full">
              {parts.map((part) => (
                <TabsTrigger key={part.key} value={part.key} className="px-2">
                  {part.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {parts.map((part) => (
              <TabsContent key={part.key} value={part.key}>
                {part.body}
              </TabsContent>
            ))}
          </Tabs>
        )}

        {day.roadmap.length > 0 && (
          <section className="space-y-1.5">
            <h3 className="font-semibold text-muted-foreground">{t.roadmap}</h3>
            <ul className="space-y-1.5">
              {day.roadmap.map((key) => (
                <li key={key} className="flex items-start gap-2">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
                  {roadmapLabel(key, locale)}
                </li>
              ))}
            </ul>
          </section>
        )}
      </CardContent>
    </Card>
  );
}

function roadmapLabel(key: string, locale: Locale): string {
  const [phaseKey, itemKey] = key.split(".");
  const item = roadmapPhases.find((p) => p.key === phaseKey)?.items.find((i) => i.key === itemKey);
  return item ? pick(item.label, locale) : key;
}
