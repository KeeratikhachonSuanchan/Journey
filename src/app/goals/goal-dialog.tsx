"use client";

import { useState } from "react";
import { SaveError } from "@/components/save-error";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSave } from "@/components/use-save";
import type { Goal } from "@/db/schema";
import { useT } from "@/lib/i18n/context";
import { createGoal, updateGoal } from "./actions";
import { GoalFormFields } from "./goal-form-fields";

/** Adds a goal, or changes one when `goal` is given. */
export function GoalDialog({
  goal,
  goals,
  open,
  onOpenChange,
}: {
  goal?: Goal;
  /** Every goal, to be part of one of them. */
  goals: Goal[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useT();
  const { saving, failed, save } = useSave();
  const [endsBeforeStart, setEndsBeforeStart] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const start = data.get("periodStart") as string;
    const end = data.get("periodEnd") as string;
    setEndsBeforeStart(!!end && end < start);
    if (end && end < start) return;
    save(
      () => (goal ? updateGoal(goal.id, data) : createGoal(data)),
      () => onOpenChange(false)
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{goal ? t.goals.editGoal : t.goals.addGoal}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <GoalFormFields defaultValues={goal} linkableGoals={goals.filter((g) => g.id !== goal?.id)} />
          {endsBeforeStart && <SaveError>{t.goals.endsBeforeStart}</SaveError>}
          {failed && <SaveError>{t.goals.saveFailed}</SaveError>}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>{t.common.cancel}</DialogClose>
            <Button type="submit" disabled={saving}>
              {goal ? t.common.save : t.goals.addGoal}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
