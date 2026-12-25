"use client";

import { Check, X } from "lucide-react";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

/** Right or wrong, in words and a mark as well as colour. Read out by screen readers as it appears. */
export function Verdict({ right, children }: { right: boolean; children?: React.ReactNode }) {
  const t = useT().english;
  const Icon = right ? Check : X;
  return (
    <p
      role="status"
      className={cn(
        "flex items-center justify-center gap-2 text-lg leading-snug font-bold",
        right ? "text-success" : "text-destructive"
      )}
    >
      <Icon aria-hidden className="size-6 shrink-0" strokeWidth={3} />
      {children ?? (right ? t.roundCorrect : t.roundNotQuite)}
    </p>
  );
}
