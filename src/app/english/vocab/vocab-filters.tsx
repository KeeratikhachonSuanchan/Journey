"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Spinner } from "@/components/spinner";
import { Chips } from "@/components/ui/chips";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/i18n/context";
import type { VocabLevel, VocabSource } from "@/db/schema";
import type { WordStatus } from "@/lib/vocab-test/logic";

type Filters = { level?: VocabLevel; source?: VocabSource; test?: WordStatus; q?: string };

/** The address holds the filters; a choice shows at once while the list catches up. */
export function VocabFilters({ initial }: { initial: Filters }) {
  const dict = useT();
  const t = dict.english;
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(initial);

  const urlQ = initial.q ?? "";
  const [q, setQ] = useState(urlQ);
  // What this box last sent. An address that says something else was changed
  // elsewhere (a tab, the back button), so the box follows it.
  const [sentQ, setSentQ] = useState(urlQ);
  const [seenQ, setSeenQ] = useState(urlQ);
  if (urlQ !== seenQ) {
    setSeenQ(urlQ);
    if (urlQ !== sentQ) {
      setSentQ(urlQ);
      setQ(urlQ);
    }
  }

  function update(next: Filters) {
    startTransition(() => {
      setShown({ ...shown, ...next });
      const params = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(next)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      params.delete("page"); // reset pagination whenever a filter changes
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  // Debounce the search box so we're not replacing the URL on every keystroke.
  useEffect(() => {
    const word = q.trim();
    if (word === sentQ) return;
    const handle = setTimeout(() => {
      setSentQ(word);
      update({ q: word || undefined });
    }, 400);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const statusLabels = dict.enums.wordStatus;
  const levelItems = { all: t.allLevels, A1: "A1", A2: "A2", B1: "B1", B2: "B2" };
  const sourceItems = { all: t.allSources, ...dict.enums.vocabSource };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <div className="relative w-full sm:w-72">
          <Search aria-hidden className="absolute top-3 left-3 size-5 text-muted-foreground" />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="px-10 [&::-webkit-search-cancel-button]:hidden"
          />
          {pending && <Spinner className="absolute top-3 right-3 size-5" />}
        </div>
        <FilterSelect
          label={t.levelLabel}
          items={levelItems}
          value={shown.level ?? "all"}
          onChange={(v) => update({ level: v === "all" ? undefined : (v as VocabLevel) })}
        />
        <FilterSelect
          label={t.sourceLabel}
          items={sourceItems}
          value={shown.source ?? "all"}
          onChange={(v) => update({ source: v === "all" ? undefined : (v as VocabSource) })}
        />
      </div>
      <Chips<WordStatus | "all">
        name="word-status"
        label={t.allTestResults}
        hideLabel
        options={[
          { value: "all", label: t.allWords },
          { value: "unknown", label: statusLabels.unknown },
          { value: "known", label: statusLabels.known },
          { value: "untested", label: statusLabels.untested },
        ]}
        value={shown.test ?? "all"}
        onValueChange={(v) => update({ test: v === "all" ? undefined : v })}
      />
    </div>
  );
}

function FilterSelect({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => onChange(v as string)}>
      <SelectTrigger aria-label={label} className="flex-1 sm:flex-none">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(items).map(([itemValue, itemLabel]) => (
          <SelectItem key={itemValue} value={itemValue}>
            {itemLabel}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
