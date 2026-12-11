import { SkeletonPage, SkeletonHeader, SkeletonRows } from "@/components/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader />
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-8 w-28" />
      </div>
      <Skeleton className="h-4 w-24" />
      <SkeletonRows rows={8} />
    </SkeletonPage>
  );
}
