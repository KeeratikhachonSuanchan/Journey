import { SkeletonCard, SkeletonHeader, SkeletonPage, SkeletonTabs } from "@/components/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-5">
      <SkeletonHeader />
      <SkeletonTabs />
      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-x-12">
        <div className="space-y-6">
          <Skeleton className="h-15 w-56" />
          <Skeleton className="h-13 w-full rounded-full" />
          <Skeleton className="h-72 w-full" />
        </div>
        <SkeletonCard lines={5} />
      </div>
    </SkeletonPage>
  );
}
