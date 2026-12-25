export const dynamic = "force-dynamic";

import { Check, TriangleAlert } from "lucide-react";
import { getFinanceData } from "../actions";
import { BUCKET_COLOR } from "../bucket-color";
import { BucketMeters } from "../bucket-summary";
import { Meter } from "@/components/meter";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { formatDate, monthStart, today } from "@/lib/dates";
import { dayText } from "@/lib/day-label";
import { computeBucketSummary, computeCategorySpend } from "@/lib/finance";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

const TOP_CATEGORIES = 10;

export default async function FinanceReviewPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const month = monthStart(today());
  const { budget, categories, transactions } = await getFinanceData(month);
  const buckets = computeBucketSummary(transactions, categories, budget);
  const spending = computeCategorySpend(transactions, categories).slice(0, TOP_CATEGORIES);

  const totalSpent = buckets.reduce((sum, b) => sum + b.spent, 0);
  const totalTarget = buckets.reduce((sum, b) => sum + b.target, 0);
  const withinPlan = buckets.every((b) => !b.overBudget);

  return (
    <div className="space-y-5">
      <PageHeader
        back={{ href: "/finance", label: dict.finance.title }}
        title={dict.finance.monthlyReview}
        sub={dayText(formatDate(month), locale, "MMMM yyyy")}
      />

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <Card>
          <CardTitle className="px-(--card-spacing)">{dict.review.totalSpent}</CardTitle>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
              <p>
                <span className="block text-4xl font-bold">{formatMoney(totalSpent, locale)}</span>
                {budget && (
                  <span className="text-muted-foreground">
                    {dict.review.ofPlan(formatMoney(totalTarget, locale))}
                  </span>
                )}
              </p>
              {budget && (
                <p
                  className={cn(
                    "flex items-center gap-1.5 font-semibold",
                    withinPlan ? "text-success" : "text-destructive"
                  )}
                >
                  {withinPlan ? (
                    <Check aria-hidden className="size-5" strokeWidth={3} />
                  ) : (
                    <TriangleAlert aria-hidden className="size-5" />
                  )}
                  {withinPlan ? dict.review.withinPlan : dict.review.overBudget}
                </p>
              )}
            </div>
            {budget ? (
              <BucketMeters buckets={buckets} />
            ) : (
              <p className="text-muted-foreground">{dict.finance.noBudget}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardTitle className="px-(--card-spacing)">{dict.review.topCategories}</CardTitle>
          <CardContent className="space-y-3.5">
            {spending.length === 0 && <p className="text-muted-foreground">{dict.review.noSpendingData}</p>}
            {spending.map((c) => (
              <Meter
                key={c.categoryId}
                label={
                  <>
                    {c.categoryName}{" "}
                    <span className="font-normal text-muted-foreground">{dict.enums.bucket[c.bucket]}</span>
                  </>
                }
                value={formatMoney(c.total, locale)}
                parts={[{ share: c.total / spending[0].total, className: BUCKET_COLOR[c.bucket] }]}
              />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
