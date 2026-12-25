"use client";

import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";

/** An answer that did not reach the server. Practice goes on; the answer waits to be sent again. */
export function SaveFailed({ onRetry }: { onRetry: () => void }) {
  const t = useT().english;
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 rounded-lg border-[1.5px] border-destructive/50 py-1.5 pr-1.5 pl-4 text-sm"
    >
      <span className="text-destructive">{t.saveFailed}</span>
      <Button variant="outline" onClick={onRetry}>
        {t.roundRetrySave}
      </Button>
    </div>
  );
}
