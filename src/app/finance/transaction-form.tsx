"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Chips } from "@/components/ui/chips";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveError } from "@/components/save-error";
import { useSave } from "@/components/use-save";
import type { Category } from "@/db/schema";
import { useLocale, useT } from "@/lib/i18n/context";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { addTransaction, type SlipExtraction } from "./actions";
import { BUCKET_COLOR } from "./bucket-color";
import { ScanSlipDialog } from "./scan-slip-dialog";

export function TransactionForm({ categories, todayStr }: { categories: Category[]; todayStr: string }) {
  const t = useT();
  const locale = useLocale();
  const formRef = useRef<HTMLFormElement>(null);
  const { saving, failed, save } = useSave();
  const [added, setAdded] = useState("");
  // Bumped when a slip has been read, so the fields below start again with its
  // values while the form stays uncontrolled.
  const [formKey, setFormKey] = useState(0);
  const [prefill, setPrefill] = useState<SlipExtraction | null>(null);

  if (categories.length === 0) {
    return (
      <Card>
        <CardTitle className="px-(--card-spacing)">{t.finance.addTransaction}</CardTitle>
        <CardContent className="text-muted-foreground">{t.finance.addCategoriesFirst}</CardContent>
      </Card>
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setAdded("");
    save(
      () => addTransaction(data),
      () => {
        const category = categories.find((c) => c.id === data.get("categoryId"));
        setAdded(t.finance.added(formatMoney(data.get("amount") as string, locale), category?.name ?? ""));
        // The date stays, for logging a few things of the same day.
        formRef.current?.reset();
        setPrefill(null);
      }
    );
  }

  return (
    <Card>
      <div className="flex min-h-11 items-center justify-between gap-3 px-(--card-spacing)">
        <CardTitle>{t.finance.addTransaction}</CardTitle>
        <ScanSlipDialog
          onExtracted={(slip) => {
            setPrefill(slip);
            setFormKey((k) => k + 1);
          }}
        />
      </div>
      <CardContent>
        <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="amount">{t.finance.amount}</Label>
            <Input
              key={`amount-${formKey}`}
              id="amount"
              name="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0"
              defaultValue={prefill?.amount ?? undefined}
              required
              className="h-14 text-2xl font-semibold tabular-nums md:text-2xl"
            />
          </div>
          <Chips
            name="categoryId"
            label={t.finance.category}
            options={categories.map((c) => ({
              value: c.id,
              label: (
                <>
                  <span aria-hidden className={cn("size-2.5 rounded-full ring-2 ring-background", BUCKET_COLOR[c.bucket])} />
                  {c.name}
                </>
              ),
            }))}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="occurredOn">{t.finance.date}</Label>
              <DatePicker
                key={`occurredOn-${formKey}`}
                id="occurredOn"
                name="occurredOn"
                defaultValue={prefill?.occurredOn ?? todayStr}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="note">
                {t.finance.note} <span className="font-normal text-muted-foreground">({t.common.optional})</span>
              </Label>
              <Input
                key={`note-${formKey}`}
                id="note"
                name="note"
                placeholder={t.finance.notePlaceholder}
                defaultValue={prefill?.note ?? undefined}
              />
            </div>
          </div>
          {failed && <SaveError>{t.finance.saveFailed}</SaveError>}
          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {t.finance.addTransaction}
          </Button>
          <p role="status" className={cn("text-center font-medium text-success", !added && "sr-only")}>
            {added}
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
