import { SkeletonPage, SkeletonHeader, SkeletonCard, SkeletonRows } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-8">
      <SkeletonHeader />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SkeletonCard lines={2} />
        <SkeletonCard lines={2} />
        <SkeletonCard lines={2} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={4} />
        </div>
        <div className="space-y-6">
          <SkeletonCard lines={4} />
          <SkeletonRows rows={6} />
        </div>
      </div>
    </SkeletonPage>
  );
}
