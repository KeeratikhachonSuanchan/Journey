"use client";

import { Meter } from "@/components/meter";
import type { BucketSummary } from "@/lib/finance";
import { useLocale, useT } from "@/lib/i18n/context";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { BUCKET_COLOR } from "./bucket-color";

/** The month's three buckets: spent against planned, and what is left of each. */
export function BucketMeters({ buckets }: { buckets: BucketSummary[] }) {
  const t = useT();
  const locale = useLocale();

  return (
    <div className="space-y-4">
      {buckets.map((b) => (
        <div key={b.bucket}>
          <Meter
            label={
              <>
                {t.enums.bucket[b.bucket]} <span className="font-normal text-muted-foreground tabular-nums">{b.ratio}%</span>
              </>
            }
            value={t.finance.spentOf(formatMoney(b.spent, locale), formatMoney(b.target, locale))}
            parts={[
              {
                share: b.target > 0 ? b.spent / b.target : b.spent > 0 ? 1 : 0,
                className: b.overBudget ? "bg-destructive" : BUCKET_COLOR[b.bucket],
              },
            ]}
          />
          <p className={cn("mt-1 text-xs tabular-nums", b.overBudget ? "font-semibold text-destructive" : "text-muted-foreground")}>
            {b.overBudget
              ? t.finance.overBy(formatMoney(-b.remaining, locale))
              : t.finance.left(formatMoney(b.remaining, locale))}
          </p>
        </div>
      ))}
    </div>
  );
}
