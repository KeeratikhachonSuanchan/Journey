export const dynamic = "force-dynamic";

import { answerTestQuestion, getTestSummary, startTestSet } from "./actions";
import { TestHome } from "./test-home";
import { SectionNav } from "../section-nav";
import { PageHeader } from "@/components/page-header";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function TestPage() {
  const t = getDictionary(await getLocale()).english;
  // Read-only until a set is started from the client.
  const summary = await getTestSummary();

  return (
    <div className="space-y-5">
      <PageHeader title={t.title} />
      <SectionNav active="test" t={t} />
      <TestHome summary={summary} start={startTestSet} save={answerTestQuestion} loadSummary={getTestSummary} />
    </div>
  );
}
