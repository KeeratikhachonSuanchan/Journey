"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/lib/i18n/context";

/** Wrapper that announces the loading state to assistive tech. */
export function SkeletonPage({
  children,
  className = "space-y-6",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const t = useT();
  return (
    <div className={className} role="status" aria-busy="true" aria-label={t.common.loading}>
      {children}
    </div>
  );
}

/** Page title on the left, optional button on the right; as tall as a PageHeader. */
export function SkeletonHeader({ action = false }: { action?: boolean }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2">
      <Skeleton className="h-8 w-44" />
      {action && <Skeleton className="h-11 w-32 rounded-full" />}
    </div>
  );
}

/** The English pages' underlined tabs. */
export function SkeletonTabs({ tabs = 3 }: { tabs?: number }) {
  return (
    <div className="flex h-11 items-center gap-6 border-b-[1.5px]">
      {Array.from({ length: tabs }).map((_, i) => (
        <Skeleton key={i} className="h-5 w-16" />
      ))}
    </div>
  );
}

/** A card with a title line and a few body lines. */
export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-1/3" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className={i === lines - 1 ? "h-4 w-2/3" : "h-4 w-full"} />
        ))}
      </CardContent>
    </Card>
  );
}

/** A card of rows, each a label with something at its end. */
export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <Card>
      <CardContent className="space-y-1">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex min-h-11 items-center justify-between gap-4">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
