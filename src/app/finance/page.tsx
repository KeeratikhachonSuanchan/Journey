export const dynamic = "force-dynamic";

import { getFinanceData } from "./actions";
import { BucketMeters } from "./bucket-summary";
import { BudgetForm } from "./budget-form";
import { CategoryManager } from "./category-manager";
import { TransactionForm } from "./transaction-form";
import { TransactionList } from "./transaction-list";
import { Fold } from "@/components/fold";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { formatDate, monthStart, today, todayStr } from "@/lib/dates";
import { computeBucketSummary } from "@/lib/finance";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";

export default async function FinancePage() {
  const locale = await getLocale();
  const t = getDictionary(locale).finance;
  const month = monthStart(today());
  const { budget, categories, transactions } = await getFinanceData(month);
  const buckets = computeBucketSummary(transactions, categories, budget);

  return (
    <div className="space-y-5">
      <PageHeader title={t.title}>
        <LinkButton href="/finance/review" variant="outline">
          {t.monthlyReview}
        </LinkButton>
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr] lg:gap-6">
        <div className="space-y-4 lg:space-y-6">
          {budget ? (
            <Card>
              <CardTitle className="px-(--card-spacing)">{t.monthBudget}</CardTitle>
              <CardContent>
                <BucketMeters buckets={buckets} />
              </CardContent>
            </Card>
          ) : (
            // Folded: a budget is set once a month, spending is added far more often.
            <Fold title={t.monthBudget} sub={t.noBudget}>
              <BudgetForm budget={null} monthStr={formatDate(month)} />
            </Fold>
          )}
          <TransactionForm categories={categories} todayStr={todayStr()} />
          <TransactionList transactions={transactions} categories={categories} />
        </div>

        <div className="space-y-4 lg:space-y-6">
          {budget && (
            <Fold
              title={t.budgetSettings}
              sub={`${formatMoney(budget.income, locale)} (${budget.needsRatio}/${budget.wantsRatio}/${budget.savingsRatio})`}
              openOnWide
            >
              <BudgetForm key={budget.id} budget={budget} monthStr={formatDate(month)} />
            </Fold>
          )}
          <Fold title={t.categories} defaultOpen={categories.length === 0} openOnWide>
            <CategoryManager categories={categories} />
          </Fold>
        </div>
      </div>
    </div>
  );
}
