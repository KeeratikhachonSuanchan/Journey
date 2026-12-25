"use client";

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
import type { Goal, Habit } from "@/db/schema";
import { useT } from "@/lib/i18n/context";
import { createHabit, updateHabit } from "./actions";
import { HabitFormFields } from "./habit-form-fields";

/** Adds a to-do, or changes one when `habit` is given. */
export function HabitDialog({
  habit,
  goals,
  open,
  onOpenChange,
}: {
  habit?: Habit;
  /** Every goal, to be part of one of them. */
  goals: Goal[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useT();
  const { saving, failed, save } = useSave();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    save(
      () => (habit ? updateHabit(habit.id, data) : createHabit(data)),
      () => onOpenChange(false)
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{habit ? t.goals.editHabit : t.goals.addHabit}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <HabitFormFields defaultValues={habit} linkableGoals={goals} />
          {failed && <SaveError>{t.goals.saveFailed}</SaveError>}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>{t.common.cancel}</DialogClose>
            <Button type="submit" disabled={saving}>
              {habit ? t.common.save : t.goals.addHabit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
