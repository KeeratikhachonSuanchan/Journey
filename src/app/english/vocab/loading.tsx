import { SkeletonHeader, SkeletonPage, SkeletonTabs } from "@/components/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-5">
      <SkeletonHeader />
      <SkeletonTabs />
      <Skeleton className="h-11 w-full rounded-lg sm:w-72" />
      <Skeleton className="h-11 w-80 max-w-full rounded-full" />
      <div className="divide-y border-t">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-2 py-4">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}
