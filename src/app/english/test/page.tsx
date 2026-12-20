export const dynamic = "force-dynamic";

import { answerTestQuestion, getTestSummary, startTestSet } from "./actions";
import { TestHome } from "./test-home";
import { SectionNav } from "../section-nav";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function TestPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  // Read-only until a set is started from the client.
  const summary = await getTestSummary();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold tracking-tight">{dict.english.testTitle}</h1>
        <SectionNav t={dict.english} />
      </div>
      <TestHome summary={summary} start={startTestSet} save={answerTestQuestion} loadSummary={getTestSummary} />
    </div>
  );
}
