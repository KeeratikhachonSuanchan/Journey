"use client";

import { useTransition } from "react";
import { Volume2 } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteUserWord, type BrowseRow } from "../actions";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import type { WordStatus } from "@/lib/vocab-test/logic";
import { useAudio } from "../use-audio";

const STATUS_STYLE: Record<WordStatus, string> = {
  known: "border-success/40 bg-success/10 text-success",
  unknown: "border-warning/40 bg-warning/10 text-warning",
  untested: "text-muted-foreground",
};

export function VocabTable({ rows }: { rows: BrowseRow[] }) {
  const dict = useT();
  const t = dict.english;
  const sourceLabels = dict.enums.vocabSource;
  const statusLabels = dict.enums.wordStatus;
  const [, startTransition] = useTransition();
  const { playWord } = useAudio();

  function handleDelete(row: BrowseRow) {
    if (!window.confirm(t.deleteWordConfirm(row.word))) return;
    startTransition(async () => {
      await deleteUserWord(row.id);
    });
  }

  if (rows.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{t.noResults}</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t.wordLabel}</TableHead>
          <TableHead>{t.meaningLabel}</TableHead>
          <TableHead className="hidden sm:table-cell">{t.levelLabel}</TableHead>
          <TableHead className="hidden sm:table-cell">{t.allSources}</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="font-medium">
              <div className="flex items-center gap-1">
                <span>{row.word}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="-my-2 size-11 shrink-0 text-muted-foreground"
                  aria-label={t.playWord}
                  onClick={() => playWord(row.id, row.word)}
                >
                  <Volume2 />
                </Button>
              </div>
              <Badge variant="outline" className={cn("mt-1 font-normal", STATUS_STYLE[row.testStatus])}>
                {statusLabels[row.testStatus]}
              </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">{row.meaning}</TableCell>
            <TableCell className="hidden sm:table-cell">
              <Badge variant="outline">{row.level}</Badge>
            </TableCell>
            <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">
              {row.source === "user" ? sourceLabels.user : sourceLabels.common}
            </TableCell>
            <TableCell>
              {row.source === "user" && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => handleDelete(row)}
                >
                  {t.deleteWord}
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
