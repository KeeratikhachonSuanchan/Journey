"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Meter } from "@/components/meter";
import { Spinner } from "@/components/spinner";
import { useLocale, useT } from "@/lib/i18n/context";
import type { TestAnswerInput, TestAnswerResult, TestQuestion, TestSummary } from "@/lib/vocab-test/logic";
import { TestSession } from "./test-session";

type Mode = "new" | "retest";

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
 * done now. Starting a set swaps in the set itself, which can run straight on
 * into the next one; leaving it comes back here with fresh numbers.
 */
export function TestHome({
  summary,
  start,
  save,
  loadSummary,
}: {
  summary: TestSummary;
  start: (mode: Mode) => Promise<TestQuestion[]>;
  save: (input: TestAnswerInput) => Promise<TestAnswerResult>;
  loadSummary: () => Promise<TestSummary>;
}) {
  const t = useT().english;
  const locale = useLocale();
  const router = useRouter();
  // `id` gives each set a session of its own.
  const [set, setSet] = useState<{ id: number; mode: Mode; questions: TestQuestion[] } | null>(null);
  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function leave() {
    setSet(null);
    router.refresh();
  }

  async function begin(mode: Mode) {
    if (starting) return;
    setStarting(true);
    setNotice(null);
    try {
      const questions = await start(mode);
      if (questions.length > 0) {
        setSet((s) => ({ id: (s?.id ?? 0) + 1, mode, questions }));
        window.scrollTo(0, 0);
      } else {
        setNotice(t.testNothingNow);
        leave();
      }
    } catch {
      setNotice(t.testStartFailed);
    } finally {
      setStarting(false);
    }
  }

  if (set) {
    return (
      <TestSession
        key={set.id}
        questions={set.questions}
        save={save}
        loadSummary={loadSummary}
        starting={starting}
        notice={notice}
        onAgain={() => begin(set.mode)}
        onLeave={leave}
      />
    );
  }

  const { oxford, others } = summary;
  const nothingToDo = summary.untested === 0 && summary.retestable === 0;
  return (
    <Card className="max-w-2xl">
      <CardContent className="space-y-5">
        <h2 className="text-xl font-bold">
          {oxford.estimate ? t.testEstimate(oxford.estimate.known, oxford.estimate.margin) : t.testInvite}
        </h2>
        <div className="space-y-4">
          {oxford.estimate && (
            <Meter
              label={t.testKnownLabel}
              value={t.ofWords(oxford.estimate.known, oxford.total)}
              parts={[{ share: oxford.estimate.known / oxford.total }]}
            />
          )}
          <Meter
            label={t.testTestedLabel}
            value={t.ofWords(oxford.tested, oxford.total)}
            parts={[{ share: oxford.total > 0 ? oxford.tested / oxford.total : 0 }]}
          />
          {others.total > 0 && (
            <p className="text-muted-foreground">{t.testOthers(others.tested, others.total, others.estimate)}</p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {summary.untested > 0 && (
            <Button size="lg" disabled={starting} onClick={() => begin("new")}>
              {starting && <Spinner className="size-5 text-current" />}
              {oxford.tested + others.tested === 0 ? t.testFirstSet : t.testNextSet}
            </Button>
          )}
          {summary.retestable > 0 && (
            <Button size="lg" variant="outline" disabled={starting} onClick={() => begin("retest")}>
              {t.testRetest(summary.retestable)}
            </Button>
          )}
        </div>
        {nothingToDo && (
          <p className="text-muted-foreground">
            {summary.nextRetestOn ? t.testNextRetestOn(formatDay(summary.nextRetestOn, locale)) : t.testAllDone}
          </p>
        )}
        {notice && <p role="status">{notice}</p>}
        <p className="text-muted-foreground">{t.testAbout}</p>
      </CardContent>
    </Card>
  );
}
