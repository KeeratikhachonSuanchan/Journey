"use client";

import { useState, useTransition } from "react";
import { Fold } from "@/components/fold";
import type { EnglishPhase } from "@/db/schema";
import { useLocale, useT } from "@/lib/i18n/context";
import { togglePracticeItem } from "./actions";
import { pick, roadmapPhases } from "./roadmap-data";

/** The six phases as stops on one line, folded away: it is looked up, not used daily. */
export function RoadmapSection({
  checkedToday,
  phaseStreaks,
  className,
}: {
  checkedToday: string[];
  phaseStreaks: Record<string, number>;
  className?: string;
}) {
  const t = useT().english;
  const locale = useLocale();
  const [checked, setChecked] = useState(() => new Set(checkedToday));
  const [, startTransition] = useTransition();

  function toggle(phase: EnglishPhase, itemKey: string) {
    const id = `${phase}.${itemKey}`;
    const willCheck = !checked.has(id);
    setChecked((prev) => {
      const next = new Set(prev);
      if (willCheck) next.add(id);
      else next.delete(id);
      return next;
    });
    startTransition(async () => {
      await togglePracticeItem(phase, itemKey, willCheck);
    });
  }

  return (
    <Fold title={t.roadmap} sub={t.roadmapSub} className={className}>
      <ol className="lg:grid lg:grid-cols-2 lg:gap-x-10">
        {roadmapPhases.map((phase, i) => {
          const streak = phaseStreaks[phase.key] ?? 0;
          const allDone = phase.items.every((item) => checked.has(`${phase.key}.${item.key}`));
          const last = i === roadmapPhases.length - 1;
          return (
            <li key={phase.key} className="relative flex gap-4 pb-6 last:pb-0">
              {/* The line down to the next stop; two columns on a wide screen have none. */}
              {!last && (
                <span aria-hidden className="absolute top-4 bottom-[-1rem] left-[13px] w-1.5 bg-primary/30 lg:hidden" />
              )}
              <span className="station mt-0.5 text-sm" data-state={allDone ? "done" : "open"}>
                {phase.order}
              </span>
              <div className="min-w-0 flex-1 text-sm">
                <h3 className="text-base leading-snug font-semibold">{pick(phase.title, locale)}</h3>
                <p className="text-muted-foreground">{pick(phase.duration, locale)}</p>
                {streak > 0 && <p className="font-semibold text-primary">{t.phaseStreak(streak)}</p>}
                <p className="mt-1">{pick(phase.description, locale)}</p>
                <ul className="mt-1.5">
                  {phase.items.map((item) => (
                    <li key={item.key}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5">
                        <input
                          type="checkbox"
                          checked={checked.has(`${phase.key}.${item.key}`)}
                          onChange={() => toggle(phase.key, item.key)}
                          className="size-5 shrink-0 accent-primary"
                        />
                        {pick(item.label, locale)}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </Fold>
  );
}
