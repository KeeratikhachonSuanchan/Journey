"use client";

import { useEffect, useState } from "react";
import { SaveError } from "@/components/save-error";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSave } from "@/components/use-save";
import { useT } from "@/lib/i18n/context";
import {
  deleteGoal,
  deleteGoalAndLeave,
  deleteHabit,
  getGoalDeletePreview,
  getHabitDeletePreview,
} from "./actions";

type OpenState = { open: boolean; onOpenChange: (open: boolean) => void };

export function DeleteGoalDialog({
  id,
  title,
  leave = false,
  ...openState
}: {
  id: string;
  title: string;
  /** Asked on the goal's own page, which won't exist afterwards. */
  leave?: boolean;
} & OpenState) {
  const t = useT().goals;
  return (
    <DeleteDialog
      id={id}
      question={t.deleteGoalTitle}
      load={getGoalDeletePreview}
      remove={leave ? deleteGoalAndLeave : deleteGoal}
      {...openState}
    >
      {({ childTitles, habitCount, reflectionCount }) => (
        <>
          <p>
            {t.deleteGoalWarning({
              title,
              children: childTitles.length,
              habits: habitCount,
              reflections: reflectionCount,
            })}
          </p>
          {childTitles.length > 0 && (
            <div className="text-foreground">
              <p className="font-semibold">{t.willDeleteChildren}</p>
              <ul className="list-disc pl-5">
                {childTitles.map((childTitle, i) => (
                  <li key={i}>{childTitle}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </DeleteDialog>
  );
}

/** The goal page's own delete button. */
export function DeleteGoalButton({ id, title }: { id: string; title: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        {t.common.delete}
      </Button>
      <DeleteGoalDialog id={id} title={title} leave open={open} onOpenChange={setOpen} />
    </>
  );
}

export function DeleteHabitDialog({ id, title, ...openState }: { id: string; title: string } & OpenState) {
  const t = useT().goals;
  return (
    <DeleteDialog
      id={id}
      question={t.deleteHabitTitle}
      load={getHabitDeletePreview}
      remove={deleteHabit}
      {...openState}
    >
      {({ reflectionCount }) => <p>{t.deleteHabitWarning({ title, reflections: reflectionCount })}</p>}
    </DeleteDialog>
  );
}

type Question<Preview> = {
  id: string;
  /** Looks up what else would go. */
  load: (id: string) => Promise<Preview>;
  remove: (id: string) => Promise<unknown>;
  /** The warning, once that is known. */
  children: (preview: Preview) => React.ReactNode;
};

function DeleteDialog<Preview>({
  question,
  open,
  onOpenChange,
  ...rest
}: { question: string } & Question<Preview> & OpenState) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{question}</DialogTitle>
        </DialogHeader>
        {/* Mounted anew each time it opens, so it never shows an old count. */}
        <DeleteQuestion {...rest} onDeleted={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

/** Nothing can be deleted before it is on screen what goes with it. */
function DeleteQuestion<Preview>({ id, load, remove, children, onDeleted }: Question<Preview> & { onDeleted: () => void }) {
  const t = useT();
  const { saving, failed, save } = useSave();
  const [preview, setPreview] = useState<{ found: Preview } | "failed" | null>(null);
  const known = preview !== null && preview !== "failed";

  useEffect(() => {
    let cancelled = false;
    load(id).then(
      (found) => !cancelled && setPreview({ found }),
      () => !cancelled && setPreview("failed")
    );
    return () => {
      cancelled = true;
    };
  }, [id, load]);

  return (
    <>
      <DialogDescription render={<div />} className="space-y-2">
        {known ? children(preview.found) : preview === null && <p role="status">{t.goals.loadingDeletePreview}</p>}
      </DialogDescription>
      {(failed || preview === "failed") && <SaveError>{t.goals.deleteFailed}</SaveError>}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>{t.common.cancel}</DialogClose>
        <Button variant="destructive" disabled={!known || saving} onClick={() => save(() => remove(id), onDeleted)}>
          {t.common.delete}
        </Button>
      </DialogFooter>
    </>
  );
}
