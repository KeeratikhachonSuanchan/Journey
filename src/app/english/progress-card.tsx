import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Meter } from "@/components/meter";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { TestSummary } from "@/lib/vocab-test/logic";
import type { ProgressSummary } from "./actions";

/** How far along: the sentence patterns practised, and the Oxford 3000 words known. */
export function ProgressCard({
  progress,
  test,
  t,
}: {
  progress: ProgressSummary;
  test: TestSummary["oxford"];
  t: Dictionary["english"];
}) {
  const share = (n: number) => (progress.total > 0 ? n / progress.total : 0);
  const legend = [
    { label: t.mastered, n: progress.mastered, dot: "bg-primary" },
    { label: t.learning, n: progress.learning, dot: "bg-primary/45" },
    { label: t.notStarted, n: progress.notStarted, dot: "bg-border" },
  ];

  return (
    <Card>
      <CardTitle className="px-(--card-spacing)">{t.progress}</CardTitle>
      <CardContent className="space-y-5">
        <div>
          <Meter
            label={t.patterns}
            value={t.patternsStarted(progress.total - progress.notStarted, progress.total)}
            parts={[{ share: share(progress.mastered) }, { share: share(progress.learning), className: "bg-primary/45" }]}
          />
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {legend.map((l) => (
              <li key={l.label} className="flex items-center gap-1.5">
                <span aria-hidden className={`size-2.5 rounded-full ${l.dot}`} />
                {l.label} <span className="tabular-nums">{l.n}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          {test.estimate ? (
            <Meter
              label={t.oxfordWords}
              value={t.aboutKnown(test.estimate.known, test.total)}
              parts={[{ share: test.estimate.known / test.total }]}
            />
          ) : (
            <Meter
              label={t.oxfordWords}
              value={t.testedOf(test.tested, test.total)}
              parts={[{ share: test.total > 0 ? test.tested / test.total : 0 }]}
            />
          )}
          <Link
            href="/english/test"
            className="-mb-2 inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
          >
            {test.tested > 0 ? t.vocabTestContinue : t.vocabTestStart}
            <ChevronRight aria-hidden className="size-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
