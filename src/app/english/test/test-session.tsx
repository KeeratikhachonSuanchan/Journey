"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/spinner";
import { useT } from "@/lib/i18n/context";
import {
  outcomeOf,
  type TestAnswerInput,
  type TestAnswerResult,
  type TestOutcome,
  type TestQuestion,
  type TestSummary,
} from "@/lib/vocab-test/logic";
import { QuizOptions } from "../quiz-options";
import { useAudio } from "../use-audio";
import { usePressGuard } from "../use-press-guard";
import { WordHeading } from "../word-heading";

const FEEDBACK_MS = 1000;

type Answer = { question: TestQuestion; outcome: TestOutcome };

/**
 * One set, a question at a time. Answers are sent one by one, in order,
 * without making the player wait; a failed save stops the line until "try
 * again". At the end: the tally, fresh numbers, and the words not known.
 */
export function TestSession({
  questions: initialQuestions,
  save,
  loadSummary,
  onNext,
}: {
  questions: TestQuestion[];
  save: (input: TestAnswerInput) => Promise<TestAnswerResult>;
  loadSummary: () => Promise<TestSummary>;
  onNext: () => void;
}) {
  const t = useT().english;
  // Snapshot: a refresh of the page behind the set never changes its questions.
  const [questions] = useState(initialQuestions);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<{ choice: string | null } | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [gone, setGone] = useState<ReadonlySet<string>>(() => new Set());
  const [saveState, setSaveState] = useState<"idle" | "saving" | "failed">("idle");
  const [summary, setSummary] = useState<TestSummary | "failed" | null>(null);
  const queueRef = useRef<TestAnswerInput[]>([]);
  const drainingRef = useRef(false);
  const failedRef = useRef(false);
  const guard = usePressGuard();
  // Only on a tap: the test measures reading, so nothing plays by itself.
  const { playWord } = useAudio();

  const done = index >= questions.length;
  const question = questions[index];

  const drain = useCallback(async () => {
    if (drainingRef.current) return;
    drainingRef.current = true;
    setSaveState("saving");
    try {
      while (queueRef.current.length > 0) {
        const input = queueRef.current[0];
        let result: TestAnswerResult;
        try {
          result = await save(input);
        } catch {
          // The answer stays first in line; "try again" resends it.
          failedRef.current = true;
          setSaveState("failed");
          return;
        }
        queueRef.current.shift();
        // Deleted since the set began: it leaves the results.
        if (!result.ok) setGone((g) => new Set(g).add(input.cardId));
      }
      setSaveState("idle");
    } finally {
      drainingRef.current = false;
    }
  }, [save]);

  const retry = useCallback(() => {
    failedRef.current = false;
    void drain();
  }, [drain]);

  function pick(choice: string | null) {
    if (answered !== null || !question || !guard()) return;
    setAnswered({ choice });
    setAnswers((a) => [...a, { question, outcome: outcomeOf(question.cardId, choice) }]);
    queueRef.current.push({ cardId: question.cardId, choice });
    if (!failedRef.current) void drain();
  }

  // The right answer shows for a second, then the next question comes by itself.
  useEffect(() => {
    if (answered === null) return;
    const timer = setTimeout(() => {
      setAnswered(null);
      setIndex((i) => i + 1);
    }, FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [answered]);

  // Fresh numbers once every answer of the set is saved.
  useEffect(() => {
    if (!done || saveState !== "idle" || summary !== null) return;
    let cancelled = false;
    loadSummary().then(
      (s) => !cancelled && setSummary(s),
      () => !cancelled && setSummary("failed")
    );
    return () => {
      cancelled = true;
    };
  }, [done, saveState, summary, loadSummary]);

  const banner = saveState === "failed" && (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-destructive/40 px-3 py-1 text-sm">
      <span className="text-destructive">{t.saveFailed}</span>
      <Button variant="outline" className="h-11 shrink-0 px-4" onClick={retry}>
        {t.roundRetrySave}
      </Button>
    </div>
  );

  if (done) {
    const kept = answers.filter((a) => !gone.has(a.question.cardId));
    const tally = (outcome: TestOutcome) => kept.filter((a) => a.outcome === outcome).length;
    const unknown = kept.filter((a) => a.outcome !== "correct");
    return (
      <div className="space-y-4">
        {banner}
        <Card>
          <CardContent className="space-y-4 py-6">
            <div className="text-center text-lg font-semibold">
              {t.testSetDone(tally("correct"), tally("dont_know"), tally("wrong"))}
            </div>
            <div className="flex flex-col items-center gap-1 text-center text-sm text-muted-foreground">
              {summary === null ? (
                saveState !== "failed" && <Spinner className="size-5" />
              ) : summary === "failed" ? (
                <Button variant="outline" className="h-11 px-4" onClick={() => setSummary(null)}>
                  {t.roundRetrySave}
                </Button>
              ) : (
                <>
                  <div>
                    {summary.oxford.estimate
                      ? t.testEstimateOf(
                          summary.oxford.estimate.known,
                          summary.oxford.estimate.margin,
                          summary.oxford.total
                        )
                      : t.testInvite}
                  </div>
                  <div>{t.testTested(summary.oxford.tested, summary.oxford.total)}</div>
                </>
              )}
            </div>
            {unknown.length > 0 && (
              <div className="space-y-1">
                <div className="text-sm font-semibold">{t.testUnknownHeading}</div>
                <ul className="divide-y">
                  {unknown.map(({ question: q }) => (
                    <li key={q.cardId} className="py-2">
                      <div>
                        <span className="font-medium">{q.word}</span>
                        {q.pos && <span className="text-muted-foreground"> ({q.pos})</span>} · {q.meaning}
                      </div>
                      {q.example && <div className="text-sm italic text-muted-foreground">{q.example}</div>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Button className="h-11 w-full" disabled={saveState !== "idle"} onClick={onNext}>
              {t.testNextSet}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const revealed = answered !== null;
  return (
    <div className="space-y-4">
      {banner}
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-5 text-center">
          <div className="text-xs text-muted-foreground">{t.testQuestion(index + 1, questions.length)}</div>
          <WordHeading
            word={question.word}
            pos={question.pos}
            onSpeak={() => playWord(question.cardId, question.word)}
          />
          <QuizOptions
            options={question.options}
            answerId={question.cardId}
            picked={answered?.choice ?? null}
            revealed={revealed}
            onPick={pick}
          />
          <Button variant="ghost" className="h-11 self-end px-4" disabled={revealed} onClick={() => pick(null)}>
            {t.testDontKnow}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
