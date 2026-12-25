"use client";

import { useId } from "react";
import { Chips } from "@/components/ui/chips";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Goal } from "@/db/schema";
import { formatDate, today } from "@/lib/dates";
import { useT } from "@/lib/i18n/context";
import { GoalSelect } from "./goal-select";

export function GoalFormFields({
  defaultValues,
  linkableGoals,
}: {
  defaultValues?: Pick<
    Goal,
    "title" | "domain" | "periodStart" | "periodEnd" | "parentId"
  >;
  linkableGoals: Goal[];
}) {
  const t = useT();
  const id = useId();

  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-title`}>{t.goals.goalTitle}</Label>
        <Input
          id={`${id}-title`}
          name="title"
          placeholder={t.goals.goalTitlePlaceholder}
          defaultValue={defaultValues?.title}
          required
        />
      </div>
      <Chips<Goal["domain"]>
        name="domain"
        label={t.goals.domain}
        options={(["dev", "finance"] as const).map((value) => ({ value, label: t.enums.domain[value] }))}
        defaultValue={defaultValues?.domain ?? "dev"}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-periodStart`}>{t.goals.periodStart}</Label>
          <DatePicker
            id={`${id}-periodStart`}
            name="periodStart"
            defaultValue={defaultValues?.periodStart ?? formatDate(today())}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-periodEnd`}>
            {t.goals.periodEnd}{" "}
            <span className="font-normal text-muted-foreground">({t.common.optional})</span>
          </Label>
          <DatePicker id={`${id}-periodEnd`} name="periodEnd" defaultValue={defaultValues?.periodEnd} />
        </div>
      </div>
      {linkableGoals.length > 0 && (
        <GoalSelect name="parentId" goals={linkableGoals} defaultValue={defaultValues?.parentId} />
      )}
    </>
  );
}
