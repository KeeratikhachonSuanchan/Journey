export const dynamic = "force-dynamic";

import { AddWordForm } from "./add-word-form";
import { SectionNav } from "../../section-nav";
import { PageHeader } from "@/components/page-header";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export default async function AddWordPage() {
  const t = getDictionary(await getLocale()).english;

  return (
    <div className="space-y-5">
      <PageHeader title={t.title} />
      <SectionNav active="vocab" t={t} />
      <div className="max-w-xl">
        <AddWordForm />
      </div>
    </div>
  );
}
