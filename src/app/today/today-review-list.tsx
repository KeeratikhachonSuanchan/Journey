"use client";

import { useId, useOptimistic, useState, useTransition } from "react";
import { Check, Undo2 } from "lucide-react";
import { createReflection, undoHabitReflection } from "@/app/goals/actions";
import { whyText } from "@/app/goals/why-text";
import { ReasonFields, type Outcome, type ReasonTag } from "@/components/reflection-fields";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { usePressGuard } from "@/components/use-press-guard";
import type { Habit, Reflection } from "@/db/schema";
import { useT } from "@/lib/i18n/context";

type Result = {
  /** Missing until the server has saved it. */
  id?: string;
  outcome: Outcome;
  reason?: string;
  tag?: ReasonTag;
};

/**
 * The day's to-dos, those without a result first. A result shows at once and is
 * saved behind it; if saving fails the to-do comes back with what was typed.
 */
export function TodayReviewList({
  activeHabits,
  existingReflections,
  todayStr,
  goalTitleMap,
  children,
}: {
  activeHabits: Habit[];
  existingReflections: Reflection[];
  /** The day on screen, which may be an earlier one. */
  todayStr: string;
  goalTitleMap: Record<string, string>;
  /** What belongs under the finished to-dos. */
  children?: React.ReactNode;
}) {
  const t = useT();
  const pressed = usePressGuard();
  const [, startTransition] = useTransition();
  const [results, showResult] = useOptimistic(
    savedResults(existingReflections),
    (current, { habitId, result }: { habitId: string; result: Result | null }) => {
      const next = new Map(current);
      if (result) next.set(habitId, result);
      else next.delete(habitId);
      return next;
    }
  );
  /** What to put back in a to-do's form when it returns to the list. */
  const [drafts, setDrafts] = useState<ReadonlyMap<string, Result>>(new Map());
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
  const [announcement, setAnnouncement] = useState("");

  const pending = activeHabits.filter((h) => !results.has(h.id));
  const logged = activeHabits.filter((h) => results.has(h.id));

  function setDraft(habitId: string, draft: Result | null) {
    setDrafts((current) => {
      const next = new Map(current);
      if (draft) next.set(habitId, draft);
      else next.delete(habitId);
      return next;
    });
  }

  function setSaveFailed(habitId: string, isFailed: boolean) {
    setFailed((current) => {
      const next = new Set(current);
      if (isFailed) next.add(habitId);
      else next.delete(habitId);
      return next;
    });
  }

  function log(habit: Habit, result: Result) {
    // The next to-do moves up under the finger, so a double tap would log that one too.
    if (!pressed()) return;
    setSaveFailed(habit.id, false);
    setDraft(habit.id, result);
    setAnnouncement(t.today.loggedAs(habit.title, t.enums.outcome[result.outcome]));
    startTransition(async () => {
      showResult({ habitId: habit.id, result });
      const data = new FormData();
      data.set("habitId", habit.id);
      data.set("occurredOn", todayStr);
      data.set("outcome", result.outcome);
      if (result.reason) data.set("reason", result.reason);
      if (result.tag) data.set("reasonTag", result.tag);
      try {
        await createReflection(data);
        setDraft(habit.id, null);
      } catch {
        setSaveFailed(habit.id, true);
      }
    });
  }

  function undo(habit: Habit, { id, ...result }: Result) {
    if (!id || !pressed()) return;
    setSaveFailed(habit.id, false);
    // Usually undone to correct it: what was written goes back into the form.
    setDraft(habit.id, result);
    setAnnouncement("");
    startTransition(async () => {
      showResult({ habitId: habit.id, result: null });
      try {
        await undoHabitReflection(id);
      } catch {
        setSaveFailed(habit.id, true);
      }
    });
  }

  if (activeHabits.length === 0) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-base">{t.today.noItemsToday}</p>
            <LinkButton href="/goals" variant="outline">
              {t.today.addTodo}
            </LinkButton>
          </CardContent>
        </Card>
        {children}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr] lg:gap-8">
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <section className="space-y-3">
        {pending.length === 0 ? (
          <h2 className="flex items-center gap-2 text-lg font-semibold text-success">
            <Check aria-hidden className="size-5.5" strokeWidth={3} />
            {t.today.allLogged}
          </h2>
        ) : (
          <>
            <h2 className="text-lg font-semibold">{t.today.left(pending.length)}</h2>
            <Card>
              <CardContent>
                <ul className="divide-y">
                  {pending.map((habit) => (
                    <PendingTodo
                      key={habit.id}
                      habit={habit}
                      goalTitle={habit.goalId ? goalTitleMap[habit.goalId] : undefined}
                      draft={drafts.get(habit.id)}
                      failed={failed.has(habit.id)}
                      onLog={(result) => log(habit, result)}
                    />
                  ))}
                </ul>
              </CardContent>
            </Card>
          </>
        )}
      </section>

      <div className="space-y-6">
        {logged.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t.today.logged(logged.length)}</h2>
            <Card>
              <CardContent>
                <ul className="divide-y">
                  {logged.map((habit) => {
                    const result = results.get(habit.id)!;
                    return (
                      <LoggedTodo
                        key={habit.id}
                        title={habit.title}
                        result={result}
                        failed={failed.has(habit.id)}
                        onUndo={() => undo(habit, result)}
                      />
                    );
                  })}
                </ul>
              </CardContent>
            </Card>
          </section>
        )}
        {children}
      </div>
    </div>
  );
}

function savedResults(reflections: Reflection[]): Map<string, Result> {
  const results = new Map<string, Result>();
  for (const r of reflections) {
    if (!r.habitId) continue;
    results.set(r.habitId, {
      id: r.id,
      outcome: r.outcome,
      reason: r.reason ?? undefined,
      tag: r.reasonTag ?? undefined,
    });
  }
  return results;
}

/** "Done" is one tap. The other two ask why first, and an answer is optional. */
function PendingTodo({
  habit,
  goalTitle,
  draft,
  failed,
  onLog,
}: {
  habit: Habit;
  goalTitle?: string;
  draft?: Result;
  failed: boolean;
  onLog: (result: Result) => void;
}) {
  const t = useT();
  const formId = useId();
  const [asking, setAsking] = useState<Exclude<Outcome, "achieved"> | null>(
    draft && draft.outcome !== "achieved" ? draft.outcome : null
  );
  const facts = [
    habit.durationMinutes !== null && t.goals.durationMinutes(habit.durationMinutes),
    habit.cadence !== "daily" && t.enums.cadence[habit.cadence],
    goalTitle && t.goals.forGoal(goalTitle),
  ].filter((fact) => !!fact);

  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-base font-semibold">{habit.title}</h3>
          {facts.length > 0 && (
            <p className="flex flex-wrap gap-x-3 text-muted-foreground">
              {facts.map((fact, i) => (
                <span key={i}>{fact}</span>
              ))}
            </p>
          )}
        </div>
        <div role="group" aria-label={habit.title} className="flex shrink-0 gap-2 *:flex-auto *:px-3 sm:*:flex-none sm:*:px-4">
          <Button variant="outline" className="border-primary text-primary" onClick={() => onLog({ outcome: "achieved" })}>
            <Check strokeWidth={3} />
            {t.enums.outcome.achieved}
          </Button>
          {(["partial", "missed"] as const).map((outcome) => (
            <Button
              key={outcome}
              variant="outline"
              aria-expanded={asking === outcome}
              aria-controls={formId}
              className="aria-expanded:border-foreground"
              onClick={() => setAsking(asking === outcome ? null : outcome)}
            >
              {t.enums.outcome[outcome]}
            </Button>
          ))}
        </div>
      </div>
      {failed && (
        <p role="alert" className="mt-3 text-destructive">
          {t.today.saveFailed}
        </p>
      )}
      <form
        id={formId}
        hidden={!asking}
        className="mt-3 space-y-4 rounded-lg bg-background p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!asking) return;
          const data = new FormData(e.currentTarget);
          onLog({
            outcome: asking,
            reason: ((data.get("reason") as string) ?? "").trim() || undefined,
            tag: (data.get("reasonTag") as ReasonTag | null) ?? undefined,
          });
        }}
      >
        <ReasonFields tag={draft?.tag} reason={draft?.reason} />
        <Button type="submit" className="w-full sm:w-auto">
          {t.common.save}
        </Button>
      </form>
    </li>
  );
}

function LoggedTodo({
  title,
  result,
  failed,
  onUndo,
}: {
  title: string;
  result: Result;
  failed: boolean;
  onUndo: () => void;
}) {
  const t = useT();
  const why = whyText({ reason: result.reason, reasonTag: result.tag }, t);
  return (
    <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
      <div className="min-w-0 py-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="font-semibold">{title}</h3>
          <StatusBadge status={result.outcome} />
        </div>
        {why && <p className="text-muted-foreground">{why}</p>}
        {failed && (
          <p role="alert" className="text-destructive">
            {t.today.saveFailed}
          </p>
        )}
      </div>
      <Button
        variant="ghost"
        className="-mr-3 px-3 text-muted-foreground"
        aria-label={t.today.undoOf(title)}
        disabled={!result.id}
        onClick={onUndo}
      >
        <Undo2 className="size-4.5" />
        {t.today.undo}
      </Button>
    </li>
  );
}
