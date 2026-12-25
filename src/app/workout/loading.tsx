import { SkeletonCard, SkeletonHeader, SkeletonPage } from "@/components/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-5">
      <SkeletonHeader />
      <Skeleton className="h-11 w-60 rounded-full" />
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr] lg:gap-8">
        <div className="space-y-4">
          <Skeleton className="h-16 w-full" />
          <SkeletonCard lines={8} />
        </div>
        <SkeletonCard lines={3} />
      </div>
    </SkeletonPage>
  );
}
