"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Chips } from "@/components/ui/chips";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Goal, Habit } from "@/db/schema";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { GoalSelect } from "./goal-select";

// Displayed Monday-first (matches the app's Monday-based week), stored as
// 0=Sunday..6=Saturday to match Date.getDay() (see habits.daysOfWeek).
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5];
const WEEKENDS = [0, 6];

function sameDays(a: number[], b: number[]) {
  return a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);
}

export function HabitFormFields({
  defaultValues,
  linkableGoals,
}: {
  defaultValues?: Pick<
    Habit,
    "title" | "cadence" | "goalId" | "durationMinutes" | "daysOfWeek"
  >;
  linkableGoals: Goal[];
}) {
  const t = useT();
  const id = useId();
  const [selectedDays, setSelectedDays] = useState<number[]>(
    defaultValues?.daysOfWeek?.length ? defaultValues.daysOfWeek : ALL_DAYS
  );
  const presets = [
    { label: t.goals.everyDay, days: ALL_DAYS },
    { label: t.goals.weekdays, days: WEEKDAYS },
    { label: t.goals.weekends, days: WEEKENDS },
  ];

  function toggleDay(day: number) {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return [...prev, day];
    });
  }

  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-title`}>{t.goals.habitTitle}</Label>
        <Input
          id={`${id}-title`}
          name="title"
          placeholder={t.goals.habitTitlePlaceholder}
          defaultValue={defaultValues?.title}
          required
        />
      </div>
      <Chips<Habit["cadence"]>
        name="cadence"
        label={t.goals.cadence}
        options={(["daily", "weekly", "monthly", "quarterly"] as const).map((value) => ({
          value,
          label: t.enums.cadence[value],
        }))}
        defaultValue={defaultValues?.cadence ?? "daily"}
        required
      />
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-sm font-medium">{t.goals.daysOfWeek}</legend>
        {/* The week as seven stops: the filled ones are the days it comes up on. */}
        <div className="grid grid-cols-7">
          {DAY_ORDER.map((day) => {
            const on = selectedDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={on}
                onClick={() => toggleDay(day)}
                className={cn(
                  "mx-auto grid aspect-square w-full max-w-11 cursor-pointer place-items-center rounded-full border-[1.5px] text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  on ? "border-primary bg-primary text-primary-foreground" : "border-input hover:bg-foreground/6"
                )}
              >
                {t.enums.dayOfWeek[day]}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {presets.map(({ label, days }) => (
            <Button
              key={label}
              type="button"
              size="sm"
              variant="outline"
              aria-pressed={sameDays(selectedDays, days)}
              className="aria-pressed:border-primary aria-pressed:text-primary"
              onClick={() => setSelectedDays(days)}
            >
              {label}
            </Button>
          ))}
        </div>
        {selectedDays.map((day) => (
          <input key={day} type="hidden" name="daysOfWeek" value={day} />
        ))}
      </fieldset>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-durationMinutes`}>
          {t.goals.duration}{" "}
          <span className="font-normal text-muted-foreground">({t.common.optional})</span>
        </Label>
        <Input
          id={`${id}-durationMinutes`}
          name="durationMinutes"
          type="number"
          inputMode="numeric"
          min={1}
          placeholder={t.goals.durationPlaceholder}
          defaultValue={defaultValues?.durationMinutes ?? undefined}
        />
      </div>
      {linkableGoals.length > 0 && (
        <GoalSelect name="goalId" goals={linkableGoals} defaultValue={defaultValues?.goalId} />
      )}
    </>
  );
}
