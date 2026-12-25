"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { deleteUserWord, type BrowseRow } from "../actions";
import { WordRow } from "../study-row";
import { useAudio } from "../use-audio";

/** One page of words, each with its sound. Words the user added can be deleted. */
export function VocabList({ rows, showStatus }: { rows: BrowseRow[]; showStatus: boolean }) {
  const dict = useT();
  const t = dict.english;
  const [pending, startTransition] = useTransition();
  const { playWord } = useAudio();

  function handleDelete(row: BrowseRow) {
    if (!window.confirm(t.deleteWordConfirm(row.word))) return;
    startTransition(async () => {
      await deleteUserWord(row.id);
    });
  }

  if (rows.length === 0) {
    return <p className="border-t py-10 text-center text-muted-foreground">{t.noResults}</p>;
  }

  return (
    <ul className="border-t text-sm lg:grid lg:grid-cols-2 lg:gap-x-12">
      {rows.map((row) => (
        <li key={row.id} className="flex border-b">
          <div className="min-w-0 flex-1">
            <WordRow
              word={row.word}
              pos={row.pos}
              meaning={row.meaning}
              example={row.example}
              onSpeak={() => playWord(row.id, row.word)}
            >
              <span className="text-xs text-muted-foreground">{row.level}</span>
              {/* An untested word says nothing: that is nearly all of them. */}
              {showStatus && row.testStatus !== "untested" && (
                <span
                  className={cn("text-xs font-semibold", row.testStatus === "known" ? "text-success" : "text-warning")}
                >
                  {dict.enums.wordStatus[row.testStatus]}
                </span>
              )}
            </WordRow>
          </div>
          {row.source === "user" && (
            <Button
              variant="ghost"
              size="icon"
              className="my-1 -mr-2 text-muted-foreground hover:text-destructive"
              aria-label={`${t.deleteWord} ${row.word}`}
              disabled={pending}
              onClick={() => handleDelete(row)}
            >
              <Trash2 />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
