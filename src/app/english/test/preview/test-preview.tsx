"use client";

import { useCallback, useRef, useState } from "react";
import {
  outcomeOf,
  type TestAnswerInput,
  type TestAnswerResult,
  type TestOutcome,
  type TestQuestion,
  type TestSummary,
} from "@/lib/vocab-test/logic";
import { TestHome } from "../test-home";

const DELAY_MS = 300;
const TOTAL = 3041;
const BEFORE = { tested: 150, known: 2100, margin: 220, retestable: 12 };

const wait = () => new Promise((resolve) => setTimeout(resolve, DELAY_MS));

function summarize(outcomes: readonly TestOutcome[]): TestSummary {
  const tested = BEFORE.tested + outcomes.length;
  const known = BEFORE.known + outcomes.filter((o) => o === "correct").length;
  return {
    total: TOTAL,
    tested,
    estimate: { known, margin: BEFORE.margin },
    untested: TOTAL - tested,
    retestable: BEFORE.retestable,
    nextRetestOn: null,
  };
}

/**
 * The real test home and set with a pretend server: answers stay in memory and
 * the numbers move with them. With `failOnce`, the third save throws once.
 */
export function TestPreview({ questions, failOnce }: { questions: TestQuestion[]; failOnce: boolean }) {
  const answersRef = useRef(new Map<string, TestOutcome>());
  const callsRef = useRef(0);
  const failedRef = useRef(false);

  const [summary, setSummary] = useState<TestSummary>(() => summarize([]));

  const start = useCallback(async (): Promise<TestQuestion[]> => {
    await wait();
    return questions;
  }, [questions]);

  const save = useCallback(
    async (input: TestAnswerInput): Promise<TestAnswerResult> => {
      await wait();
      callsRef.current += 1;
      if (failOnce && !failedRef.current && callsRef.current === 3) {
        failedRef.current = true;
        throw new Error("preview: this save fails once");
      }
      const outcome = outcomeOf(input.cardId, input.choice);
      answersRef.current.set(input.cardId, outcome);
      return { ok: true, outcome };
    },
    [failOnce]
  );

  const loadSummary = useCallback(async (): Promise<TestSummary> => {
    await wait();
    const next = summarize([...answersRef.current.values()]);
    setSummary(next);
    return next;
  }, []);

  return <TestHome summary={summary} start={start} save={save} loadSummary={loadSummary} />;
}
