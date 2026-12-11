import { SkeletonPage, SkeletonHeader, SkeletonCard, SkeletonRows } from "@/components/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader />
      <Skeleton className="h-4 w-56" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SkeletonCard lines={2} />
        <SkeletonCard lines={2} />
      </div>
      <SkeletonRows rows={5} />
    </SkeletonPage>
  );
}
