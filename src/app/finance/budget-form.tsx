"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveError } from "@/components/save-error";
import { useSave } from "@/components/use-save";
import type { Budget } from "@/db/schema";
import type { BucketName } from "@/lib/finance";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { upsertBudget } from "./actions";
import { BUCKET_COLOR } from "./bucket-color";

/** The month's income and how it is split between the three buckets. */
export function BudgetForm({ budget, monthStr }: { budget: Budget | null; monthStr: string }) {
  const t = useT();
  const { saving, failed, save } = useSave();
  const [saved, setSaved] = useState(false);
  const [split, setSplit] = useState<Record<BucketName, string>>({
    needs: String(budget?.needsRatio ?? 50),
    wants: String(budget?.wantsRatio ?? 30),
    savings: String(budget?.savingsRatio ?? 20),
  });
  const total = Object.values(split).reduce((sum, n) => sum + (Number(n) || 0), 0);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSaved(false);
    save(
      () => upsertBudget(data),
      () => setSaved(true)
    );
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => setSaved(false)} className="space-y-4">
      <input type="hidden" name="month" value={monthStr} />
      <div className="space-y-1.5">
        <Label htmlFor="income">{t.finance.monthlyIncome}</Label>
        <Input
          id="income"
          name="income"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          defaultValue={budget?.income ?? ""}
          placeholder="30000"
          required
        />
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-sm font-medium">{t.finance.split}</legend>
        <div className="grid grid-cols-3 gap-2">
          {(["needs", "wants", "savings"] as const).map((bucket) => (
            <div key={bucket} className="space-y-1">
              <Label htmlFor={`${bucket}Ratio`} className="font-normal text-muted-foreground">
                <span aria-hidden className={cn("size-2.5 rounded-full", BUCKET_COLOR[bucket])} />
                {t.enums.bucket[bucket]}
              </Label>
              <Input
                id={`${bucket}Ratio`}
                name={`${bucket}Ratio`}
                type="number"
                inputMode="numeric"
                min="0"
                max="100"
                value={split[bucket]}
                onChange={(e) => setSplit((s) => ({ ...s, [bucket]: e.target.value }))}
                required
              />
            </div>
          ))}
        </div>
        {total !== 100 && (
          <p role="status" className="mt-2 text-sm font-medium text-warning">
            {t.finance.splitTotal(total)}
          </p>
        )}
      </fieldset>
      {failed && <SaveError>{t.finance.saveFailed}</SaveError>}
      <div className="flex items-center gap-3">
        <Button type="submit" variant={budget ? "outline" : "default"} disabled={saving}>
          {t.finance.saveBudget}
        </Button>
        <span role="status" className="text-sm font-medium text-success">
          {saved && t.finance.budgetSaved}
        </span>
      </div>
    </form>
  );
}
