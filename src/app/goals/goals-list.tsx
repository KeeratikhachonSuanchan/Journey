"use client";

import { useState } from "react";
import Link from "next/link";
import { EllipsisVertical, Pause, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { SaveError } from "@/components/save-error";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSave } from "@/components/use-save";
import type { Goal, Habit } from "@/db/schema";
import { useLocale, useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { toggleHabit } from "./actions";
import { DeleteGoalDialog, DeleteHabitDialog } from "./delete-dialogs";
import { formatPeriodRange } from "./format-period";
import { summarizeDaysOfWeek } from "./format-days";
import { GoalDialog } from "./goal-dialog";
import { HabitDialog } from "./habit-dialog";
import { ReflectGoalDialog } from "./reflect-goal-dialog";

type RowDialog = "edit" | "delete" | null;

/** Every goal, the open ones first. */
export function GoalsSection({ goals, todayStr }: { goals: Goal[]; todayStr: string }) {
  const t = useT();
  const [adding, setAdding] = useState(false);
  const titles = new Map(goals.map((g) => [g.id, g.title]));
  const sorted = [...goals].sort((a, b) => Number(b.status === "open") - Number(a.status === "open"));

  return (
    <ListSection
      title={t.goals.goalsCount(goals.length)}
      add={t.goals.addGoal}
      onAdd={() => setAdding(true)}
      empty={goals.length === 0 ? t.goals.noGoalsYet : undefined}
      dialog={<GoalDialog goals={goals} open={adding} onOpenChange={setAdding} />}
    >
      {sorted.map((goal) => (
        <GoalRow
          key={goal.id}
          goal={goal}
          goals={goals}
          parentTitle={goal.parentId ? titles.get(goal.parentId) : undefined}
          todayStr={todayStr}
        />
      ))}
    </ListSection>
  );
}

/** Every to-do, the paused ones last. */
export function HabitsSection({ habits, goals }: { habits: Habit[]; goals: Goal[] }) {
  const t = useT();
  const [adding, setAdding] = useState(false);
  const titles = new Map(goals.map((g) => [g.id, g.title]));
  const sorted = [...habits].sort((a, b) => Number(b.active) - Number(a.active));

  return (
    <ListSection
      title={t.goals.habitsCount(habits.length)}
      add={t.goals.addHabit}
      onAdd={() => setAdding(true)}
      empty={habits.length === 0 ? t.goals.noHabitsYet : undefined}
      dialog={<HabitDialog goals={goals} open={adding} onOpenChange={setAdding} />}
    >
      {sorted.map((habit) => (
        <HabitRow
          key={habit.id}
          habit={habit}
          goals={goals}
          goalTitle={habit.goalId ? titles.get(habit.goalId) : undefined}
        />
      ))}
    </ListSection>
  );
}

function ListSection({
  title,
  add,
  onAdd,
  empty,
  dialog,
  children,
}: {
  title: string;
  add: string;
  onAdd: () => void;
  empty?: string;
  dialog: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Button variant="outline" onClick={onAdd}>
          <Plus />
          {add}
        </Button>
      </div>
      <Card>
        <CardContent>
          {empty ? <p className="text-muted-foreground">{empty}</p> : <ul className="-my-2 divide-y">{children}</ul>}
        </CardContent>
      </Card>
      {dialog}
    </section>
  );
}

function GoalRow({
  goal,
  goals,
  parentTitle,
  todayStr,
}: {
  goal: Goal;
  goals: Goal[];
  parentTitle?: string;
  todayStr: string;
}) {
  const t = useT();
  const locale = useLocale();
  const [dialog, setDialog] = useState<RowDialog>(null);

  return (
    <li className="flex items-center gap-2 py-2">
      <Link
        href={`/goals/${goal.id}`}
        className="group min-w-0 flex-1 rounded-lg py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="block text-base leading-snug font-semibold group-hover:text-primary">{goal.title}</span>
        <Facts
          facts={[
            formatPeriodRange(goal.periodStart, goal.periodEnd, locale),
            t.enums.domain[goal.domain],
            parentTitle && t.goals.forGoal(parentTitle),
          ]}
        />
        {goal.status !== "open" && <StatusBadge status={goal.status} className="mt-1.5" />}
      </Link>
      <ReflectGoalDialog goalId={goal.id} goalTitle={goal.title} todayStr={todayStr} />
      <RowMenu title={goal.title} onEdit={() => setDialog("edit")} onDelete={() => setDialog("delete")} />
      <GoalDialog goal={goal} goals={goals} open={dialog === "edit"} onOpenChange={(open) => setDialog(open ? "edit" : null)} />
      <DeleteGoalDialog
        id={goal.id}
        title={goal.title}
        open={dialog === "delete"}
        onOpenChange={(open) => setDialog(open ? "delete" : null)}
      />
    </li>
  );
}

function HabitRow({ habit, goals, goalTitle }: { habit: Habit; goals: Goal[]; goalTitle?: string }) {
  const t = useT();
  const { saving, failed, save } = useSave();
  const [dialog, setDialog] = useState<RowDialog>(null);
  const days = summarizeDaysOfWeek(habit.daysOfWeek, t);

  return (
    <li className="flex items-center gap-2 py-2">
      <div className="min-w-0 flex-1 py-1.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className={cn("text-base leading-snug font-semibold", !habit.active && "text-muted-foreground")}>
            {habit.title}
          </h3>
          {!habit.active && (
            <Badge variant="outline" className="text-muted-foreground">
              <Pause aria-hidden />
              {t.goals.paused}
            </Badge>
          )}
        </div>
        <Facts
          facts={[
            // "Every day, Mon–Fri" would contradict itself: the days say it all.
            habit.cadence === "daily" && days ? days : t.enums.cadence[habit.cadence],
            habit.cadence !== "daily" && days,
            habit.durationMinutes !== null && t.goals.durationMinutes(habit.durationMinutes),
            goalTitle && t.goals.forGoal(goalTitle),
          ]}
        />
        {failed && <SaveError>{t.goals.saveFailed}</SaveError>}
      </div>
      <RowMenu title={habit.title} onEdit={() => setDialog("edit")} onDelete={() => setDialog("delete")}>
        <DropdownMenuItem disabled={saving} onClick={() => save(() => toggleHabit(habit.id, !habit.active))}>
          {habit.active ? <Pause /> : <Play />}
          {habit.active ? t.goals.pause : t.goals.resume}
        </DropdownMenuItem>
      </RowMenu>
      <HabitDialog habit={habit} goals={goals} open={dialog === "edit"} onOpenChange={(open) => setDialog(open ? "edit" : null)} />
      <DeleteHabitDialog
        id={habit.id}
        title={habit.title}
        open={dialog === "delete"}
        onOpenChange={(open) => setDialog(open ? "delete" : null)}
      />
    </li>
  );
}

function RowMenu({
  title,
  onEdit,
  onDelete,
  children,
}: {
  title: string;
  onEdit: () => void;
  onDelete: () => void;
  /** What this kind of row can do besides being edited or deleted. */
  children?: React.ReactNode;
}) {
  const t = useT();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={t.common.optionsFor(title)} className="-mr-2.5">
        <EllipsisVertical />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={onEdit}>
          <Pencil />
          {t.common.edit}
        </DropdownMenuItem>
        {children}
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2 />
          {t.common.delete}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Facts({ facts }: { facts: (string | false | null | undefined)[] }) {
  return (
    <span className="flex flex-wrap gap-x-3 text-muted-foreground">
      {facts.map((fact, i) => fact && <span key={i}>{fact}</span>)}
    </span>
  );
}
