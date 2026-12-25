"use client";

import { useId, useState } from "react";
import { Chips } from "@/components/ui/chips";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Reflection } from "@/db/schema";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

export type Outcome = Reflection["outcome"];
export type ReasonTag = NonNullable<Reflection["reasonTag"]>;

const REASON_TAGS: ReasonTag[] = ["time", "scope", "motivation", "external", "other"];

/** Why something fell short: what kind of thing got in the way, and a few words about it. */
export function ReasonFields({ tag, reason }: { tag?: ReasonTag; reason?: string }) {
  const t = useT();
  const id = useId();
  const optional = <span className="font-normal text-muted-foreground">({t.common.optional})</span>;

  return (
    <div className="space-y-4">
      <Chips
        name="reasonTag"
        label={
          <>
            {t.today.tag} {optional}
          </>
        }
        options={REASON_TAGS.map((value) => ({ value, label: t.enums.reasonTag[value] }))}
        defaultValue={tag}
      />
      <div className="space-y-1.5">
        <Label htmlFor={id}>
          {t.today.why} {optional}
        </Label>
        <Input id={id} name="reason" placeholder={t.today.whyPlaceholder} defaultValue={reason} />
      </div>
    </div>
  );
}

/** The whole reflection: how it went and, when it fell short, why. */
export function ReflectionFields() {
  const t = useT();
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const fellShort = outcome === "partial" || outcome === "missed";

  return (
    <div className="space-y-4">
      <Chips<Outcome>
        name="outcome"
        label={t.today.outcome}
        options={(["achieved", "partial", "missed"] as const).map((value) => ({
          value,
          label: t.enums.outcome[value],
        }))}
        onValueChange={setOutcome}
        required
      />
      {/* Hidden, not removed: what was typed is still there after trying another outcome,
          and a disabled fieldset sends nothing. */}
      <fieldset disabled={!fellShort} className={cn("min-w-0", !fellShort && "hidden")}>
        <ReasonFields />
      </fieldset>
    </div>
  );
}
