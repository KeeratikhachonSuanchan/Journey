"use client";

import { useState } from "react";
import { ReflectionFields } from "@/components/reflection-fields";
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
import { useT } from "@/lib/i18n/context";
import { createReflection } from "./actions";

/** Records how a goal went. The only thing that changes a goal's status. */
export function ReflectGoalDialog({
  goalId,
  goalTitle,
  todayStr,
  variant = "outline",
}: {
  goalId: string;
  goalTitle: string;
  todayStr: string;
  variant?: "default" | "outline";
}) {
  const t = useT();
  const { saving, failed, save } = useSave();
  const [open, setOpen] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    save(
      () => createReflection(data),
      () => setOpen(false)
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant={variant} aria-label={t.goals.reviewOf(goalTitle)} onClick={() => setOpen(true)}>
        {t.goals.review}
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{goalTitle}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="goalId" value={goalId} />
          <input type="hidden" name="occurredOn" value={todayStr} />
          <ReflectionFields />
          {failed && <SaveError>{t.goals.saveFailed}</SaveError>}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>{t.common.cancel}</DialogClose>
            <Button type="submit" disabled={saving}>
              {t.common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
