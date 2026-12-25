export const dynamic = "force-dynamic";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { getVocabList } from "../actions";
import { SectionNav } from "../section-nav";
import { VocabFilters } from "./vocab-filters";
import { VocabList } from "./vocab-list";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";
import { parseWordStatus } from "@/lib/vocab-test/logic";
import type { VocabLevel, VocabSource } from "@/db/schema";

type SearchParams = {
  level?: string;
  source?: string;
  test?: string;
  q?: string;
  page?: string;
};

const LEVELS: VocabLevel[] = ["A1", "A2", "B1", "B2"];
const SOURCES: VocabSource[] = ["user", "common"];

export default async function VocabPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const t = getDictionary(await getLocale()).english;

  const level = LEVELS.includes(sp.level as VocabLevel) ? (sp.level as VocabLevel) : undefined;
  const source = SOURCES.includes(sp.source as VocabSource) ? (sp.source as VocabSource) : undefined;
  const test = parseWordStatus(sp.test);
  const q = sp.q?.trim() || undefined;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const { rows, total, pageSize } = await getVocabList({ level, source, test, q, page });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function pageHref(target: number) {
    const params = new URLSearchParams();
    if (level) params.set("level", level);
    if (source) params.set("source", source);
    if (test) params.set("test", test);
    if (q) params.set("q", q);
    params.set("page", String(target));
    return `/english/vocab?${params.toString()}`;
  }

  return (
    <div className="space-y-5">
      <PageHeader title={t.title} />
      <SectionNav active="vocab" t={t} />

      <VocabFilters initial={{ level, source, test, q }} />

      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-muted-foreground tabular-nums">{t.resultCount(total)}</p>
          <LinkButton href="/english/vocab/new" variant="outline">
            <Plus />
            {t.addWord}
          </LinkButton>
        </div>
        {/* Under a status filter every row would say the same. */}
        <VocabList rows={rows} showStatus={!test} />
      </div>

      {totalPages > 1 && (
        <nav aria-label={t.pageOf(page, totalPages)} className="flex items-center justify-between gap-2">
          <PageButton href={page > 1 ? pageHref(page - 1) : null}>
            <ChevronLeft />
            {t.prev}
          </PageButton>
          <span className="text-muted-foreground tabular-nums">{t.pageOf(page, totalPages)}</span>
          <PageButton href={page < totalPages ? pageHref(page + 1) : null}>
            {t.next}
            <ChevronRight />
          </PageButton>
        </nav>
      )}
    </div>
  );
}

/** A link to a neighbouring page, or the same button switched off when there is none. */
function PageButton({ href, children }: { href: string | null; children: React.ReactNode }) {
  if (href === null) {
    return (
      <Button variant="outline" disabled>
        {children}
      </Button>
    );
  }
  return (
    <LinkButton variant="outline" href={href}>
      {children}
    </LinkButton>
  );
}
