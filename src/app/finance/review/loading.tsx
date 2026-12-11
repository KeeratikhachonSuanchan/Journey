import { SkeletonPage, SkeletonHeader, SkeletonCard } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-8">
      <SkeletonHeader />
      <SkeletonCard lines={3} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} />
      </div>
    </SkeletonPage>
  );
}
