"use client";

import { Check, CircleDashed, Contrast, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Goal } from "@/db/schema";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

const LOOK = {
  open: { icon: CircleDashed, className: "text-muted-foreground" },
  achieved: { icon: Check, className: "border-success/50 text-success" },
  partial: { icon: Contrast, className: "border-warning/50 text-warning" },
  missed: { icon: X, className: "border-destructive/50 text-destructive" },
} as const;

/** How a goal or a to-do went. The icon says it too, so colour is never the only sign. */
export function StatusBadge({ status, className }: { status: Goal["status"]; className?: string }) {
  const t = useT();
  const { icon: Icon, className: look } = LOOK[status];
  return (
    <Badge variant="outline" className={cn(look, className)}>
      <Icon aria-hidden strokeWidth={2.75} />
      {t.enums.status[status]}
    </Badge>
  );
}
