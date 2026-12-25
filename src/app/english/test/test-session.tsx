"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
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
import { FocusAction, FocusBody, FocusFrame, MainAction } from "../focus-frame";
import { QuizOptions } from "../quiz-options";
import { SaveFailed } from "../save-failed";
import { WordRow } from "../study-row";
import { useAudio } from "../use-audio";
import { usePressGuard } from "@/components/use-press-guard";
import { Verdict } from "../verdict";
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
  starting,
  notice,
  onAgain,
  onLeave,
}: {
  questions: TestQuestion[];
  save: (input: TestAnswerInput) => Promise<TestAnswerResult>;
  loadSummary: () => Promise<TestSummary>;
  /** The next set is on its way. */
  starting: boolean;
  /** Why the next set did not start. */
  notice: string | null;
  onAgain: () => void;
  onLeave: () => void;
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

  const pick = useCallback(
    (choice: string | null) => {
      if (answered !== null || !question || !guard()) return;
      setAnswered({ choice });
      setAnswers((a) => [...a, { question, outcome: outcomeOf(question.cardId, choice) }]);
      queueRef.current.push({ cardId: question.cardId, choice });
      if (!failedRef.current) void drain();
    },
    [answered, question, guard, drain]
  );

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

  const saveFailed = saveState === "failed" && <SaveFailed onRetry={retry} />;

  if (done) {
    const kept = answers.filter((a) => !gone.has(a.question.cardId));
    const tally = (outcome: TestOutcome) => kept.filter((a) => a.outcome === outcome).length;
    const unknown = kept.filter((a) => a.outcome !== "correct");
    return (
      <FocusFrame notice={saveFailed}>
        <FocusBody className="gap-6 py-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold">{t.testSetDone(tally("correct"), kept.length)}</h2>
            <p className="text-muted-foreground">{t.testSetTally(tally("dont_know"), tally("wrong"))}</p>
          </div>
          <div className="flex min-h-13 flex-col items-center justify-center text-muted-foreground">
            {summary === null ? (
              saveState !== "failed" && <Spinner className="size-5" />
            ) : summary === "failed" ? (
              <Button variant="outline" onClick={() => setSummary(null)}>
                {t.roundRetrySave}
              </Button>
            ) : (
              <>
                <p>
                  {summary.oxford.estimate
                    ? t.testEstimateOf(summary.oxford.estimate.known, summary.oxford.estimate.margin, summary.oxford.total)
                    : t.testInvite}
                </p>
                <p>{t.testTested(summary.oxford.tested, summary.oxford.total)}</p>
              </>
            )}
          </div>
          {unknown.length > 0 && (
            <section className="w-full rounded-xl bg-card px-5 pt-4 pb-2 text-left text-sm">
              <h3 className="text-[1.0625rem] font-semibold">{t.testUnknownHeading(unknown.length)}</h3>
              <ul className="divide-y">
                {unknown.map(({ question: q }) => (
                  <li key={q.cardId}>
                    <WordRow
                      word={q.word}
                      pos={q.pos}
                      meaning={q.meaning}
                      example={q.example}
                      onSpeak={() => playWord(q.cardId, q.word)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </FocusBody>
        <FocusAction>
          <Button size="lg" variant="outline" onClick={onLeave}>
            {t.testLeave}
          </Button>
          <MainAction disabled={saveState !== "idle" || starting} onPress={onAgain}>
            {starting && <Spinner className="size-5 text-current" />}
            {t.testNextSet}
          </MainAction>
        </FocusAction>
        {notice && (
          <p role="status" className="px-5 pb-4 text-center">
            {notice}
          </p>
        )}
      </FocusFrame>
    );
  }

  const revealed = answered !== null;
  const right = answered?.choice === question.cardId;
  return (
    <FocusFrame progress={{ done: index, total: questions.length }} notice={saveFailed}>
      <FocusBody>
        <p className="text-muted-foreground">{t.roundWordPrompt}</p>
        <WordHeading
          word={question.word}
          pos={question.pos}
          onSpeak={() => playWord(question.cardId, question.word)}
        />
      </FocusBody>
      <div className="px-5">
        <QuizOptions
          options={question.options}
          answerId={question.cardId}
          picked={answered?.choice ?? null}
          revealed={revealed}
          onPick={pick}
        />
      </div>
      <FocusAction>
        {revealed ? (
          answered.choice !== null && <Verdict right={right} />
        ) : (
          // Not a MainAction: a stray Enter would record a word as unknown.
          <Button size="lg" variant="outline" className="flex-1" onClick={() => pick(null)}>
            {t.testDontKnow}
          </Button>
        )}
      </FocusAction>
    </FocusFrame>
  );
}
