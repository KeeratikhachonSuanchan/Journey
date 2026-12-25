"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Goal } from "@/db/schema";
import { useT } from "@/lib/i18n/context";

/** The goal something is part of, or none. */
export function GoalSelect({
  name,
  goals,
  defaultValue,
}: {
  name: string;
  goals: Goal[];
  defaultValue?: string | null;
}) {
  const t = useT();
  const id = useId();

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{t.goals.linkToGoal}</Label>
      <Select
        name={name}
        defaultValue={defaultValue ?? "none"}
        items={{
          none: t.goals.none,
          ...Object.fromEntries(goals.map((g) => [g.id, g.title])),
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">{t.goals.none}</SelectItem>
          {goals.map((g) => (
            <SelectItem key={g.id} value={g.id}>
              {g.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
