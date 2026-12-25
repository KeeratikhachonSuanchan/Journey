"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { SaveError } from "@/components/save-error";
import { useSave } from "@/components/use-save";
import type { Category, Transaction } from "@/db/schema";
import { dayText } from "@/lib/day-label";
import { useLocale, useT } from "@/lib/i18n/context";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { deleteTransaction } from "./actions";
import { BUCKET_COLOR } from "./bucket-color";

/** The month's transactions under the day they happened, latest first. */
export function TransactionList({
  transactions,
  categories,
}: {
  transactions: Transaction[];
  categories: Category[];
}) {
  const t = useT();
  const locale = useLocale();
  const { saving, failed, save } = useSave();
  const categoryOf = new Map(categories.map((c) => [c.id, c]));

  const sorted = [...transactions].sort(
    (a, b) => b.occurredOn.localeCompare(a.occurredOn) || b.createdAt.getTime() - a.createdAt.getTime()
  );
  const days = new Map<string, Transaction[]>();
  for (const tx of sorted) days.set(tx.occurredOn, [...(days.get(tx.occurredOn) ?? []), tx]);

  return (
    <Card>
      <CardTitle className="px-(--card-spacing)">{t.finance.transactions(transactions.length)}</CardTitle>
      <CardContent className="space-y-4">
        {failed && <SaveError>{t.finance.saveFailed}</SaveError>}
        {sorted.length === 0 && <p className="text-muted-foreground">{t.finance.noTransactionsThisMonth}</p>}
        {[...days].map(([day, items]) => (
          <section key={day}>
            <h3 className="border-b pb-1 text-muted-foreground">{dayText(day, locale, "EEE d MMM")}</h3>
            <ul className="divide-y">
              {items.map((tx) => {
                const category = categoryOf.get(tx.categoryId);
                const amount = formatMoney(tx.amount, locale);
                const what = [category?.name, amount].filter(Boolean).join(" ");
                return (
                  <li key={tx.id} className="flex min-h-13 items-center gap-3">
                    {category && (
                      <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", BUCKET_COLOR[category.bucket])} />
                    )}
                    <div className="min-w-0 flex-1 py-1.5">
                      <div className="text-base leading-snug">{category?.name}</div>
                      {tx.note && <div className="text-muted-foreground">{tx.note}</div>}
                    </div>
                    <span className="text-base font-semibold tabular-nums">{amount}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="-mr-3 text-muted-foreground hover:text-destructive"
                      aria-label={t.finance.deleteTransaction(what)}
                      disabled={saving}
                      onClick={() => {
                        if (window.confirm(t.finance.deleteTransactionConfirm(what))) {
                          save(() => deleteTransaction(tx.id));
                        }
                      }}
                    >
                      <Trash2 className="size-4.5" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </CardContent>
    </Card>
  );
}
