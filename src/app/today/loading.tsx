import { SkeletonPage, SkeletonHeader, SkeletonRows } from "@/components/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader />
      <Skeleton className="h-9 w-64" />
      <SkeletonRows rows={6} />
    </SkeletonPage>
  );
}
