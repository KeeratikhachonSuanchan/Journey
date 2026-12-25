"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateReminderTime } from "./actions";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

export function ReminderTimeForm({ initialTime }: { initialTime: string | null }) {
  const t = useT();
  const [time, setTime] = useState(initialTime ?? "20:00");
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");

  function handleSave() {
    setStatus("idle");
    const formData = new FormData();
    formData.set("reminderTime", time);
    startTransition(async () => {
      try {
        await updateReminderTime(formData);
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    });
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor="reminder-time">{t.today.reminderTimeLabel}</Label>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          id="reminder-time"
          type="time"
          value={time}
          onChange={(e) => {
            setTime(e.target.value);
            setStatus("idle");
          }}
          className="w-36"
        />
        <Button type="button" variant="outline" onClick={handleSave} disabled={isPending || !time}>
          {t.common.save}
        </Button>
        <span role="status" className={cn("text-sm", status === "error" ? "text-destructive" : "text-muted-foreground")}>
          {status === "saved" && t.today.reminderTimeSaved}
          {status === "error" && t.today.reminderTimeFailed}
        </span>
      </div>
    </div>
  );
}
