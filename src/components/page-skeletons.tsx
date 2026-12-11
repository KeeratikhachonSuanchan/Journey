import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Wrapper that announces the loading state to assistive tech. */
export function SkeletonPage({
  children,
  className = "space-y-6",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className} role="status" aria-busy="true" aria-label="Loading">
      {children}
    </div>
  );
}

/** Page title on the left, optional action button on the right. */
export function SkeletonHeader({ action = true }: { action?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <Skeleton className="h-7 w-40" />
      {action && <Skeleton className="h-8 w-32" />}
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
          <Skeleton
            key={i}
            className={i === lines - 1 ? "h-4 w-2/3" : "h-4 w-full"}
          />
        ))}
      </CardContent>
    </Card>
  );
}

/** A card containing a list of rows (label + trailing badge). */
export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <Card>
      <CardContent className="space-y-3 pt-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/** Highlighted "hero" card used on dashboard / english overview. */
export function SkeletonHero() {
  return (
    <Card className="border-primary/25 bg-primary/5">
      <CardContent className="flex items-center justify-between gap-4 py-5">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="h-8 w-24" />
      </CardContent>
    </Card>
  );
}
