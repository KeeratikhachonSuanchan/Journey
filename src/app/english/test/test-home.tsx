"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/spinner";
import { useLocale, useT } from "@/lib/i18n/context";
import type { TestAnswerInput, TestAnswerResult, TestQuestion, TestSummary } from "@/lib/vocab-test/logic";
import { TestSession } from "./test-session";

/** "yyyy-MM-dd" as a date in the reader's language, Gregorian years in Thai too. */
function formatDay(day: string, locale: "en" | "th"): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "th" ? "th-TH-u-ca-gregory" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

/**
 * The test's first screen: how much is tested, the estimate, and what can be
 * done now. Starting a set swaps in the set itself; finishing it comes back
 * here with fresh numbers.
 */
export function TestHome({
  summary,
  start,
  save,
  loadSummary,
}: {
  summary: TestSummary;
  start: (mode: "new" | "retest") => Promise<TestQuestion[]>;
  save: (input: TestAnswerInput) => Promise<TestAnswerResult>;
  loadSummary: () => Promise<TestSummary>;
}) {
  const t = useT().english;
  const locale = useLocale();
  const router = useRouter();
  const [questions, setQuestions] = useState<TestQuestion[] | null>(null);
  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function begin(mode: "new" | "retest") {
    if (starting) return;
    setStarting(true);
    setNotice(null);
    try {
      const set = await start(mode);
      if (set.length > 0) {
        setQuestions(set);
      } else {
        setNotice(t.testNothingNow);
        router.refresh();
      }
    } catch {
      setNotice(t.testStartFailed);
    } finally {
      setStarting(false);
    }
  }

  if (questions) {
    return (
      <TestSession
        questions={questions}
        save={save}
        loadSummary={loadSummary}
        onNext={() => {
          setQuestions(null);
          router.refresh();
        }}
      />
    );
  }

  const { oxford, others } = summary;
  const nothingToDo = summary.untested === 0 && summary.retestable === 0;
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-6 text-center">
        <div className="space-y-1">
          <div className="text-lg font-semibold">{t.testTested(oxford.tested, oxford.total)}</div>
          <div className="text-sm text-muted-foreground">
            {oxford.estimate ? t.testEstimate(oxford.estimate.known, oxford.estimate.margin) : t.testInvite}
          </div>
          {others.total > 0 && (
            <div className="text-xs text-muted-foreground">
              {t.testOthers(others.tested, others.total, others.estimate)}
            </div>
          )}
        </div>
        <div className="flex w-full flex-col items-center gap-2">
          {summary.untested > 0 && (
            <Button className="h-11 w-full max-w-xs" disabled={starting} onClick={() => begin("new")}>
              {oxford.tested + others.tested === 0 ? t.testFirstSet : t.testNextSet}
            </Button>
          )}
          {summary.retestable > 0 && (
            <Button
              variant="outline"
              className="h-11 w-full max-w-xs"
              disabled={starting}
              onClick={() => begin("retest")}
            >
              {t.testRetest(summary.retestable)}
            </Button>
          )}
          {nothingToDo && (
            <div className="text-sm text-muted-foreground">
              {summary.nextRetestOn ? t.testNextRetestOn(formatDay(summary.nextRetestOn, locale)) : t.testAllDone}
            </div>
          )}
          {starting && <Spinner className="size-5" />}
          {notice && <div className="text-sm text-muted-foreground">{notice}</div>}
        </div>
      </CardContent>
    </Card>
  );
}
