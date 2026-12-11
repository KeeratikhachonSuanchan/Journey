import { SkeletonPage, SkeletonHeader, SkeletonCard, SkeletonRows } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} />
      </div>
      <SkeletonRows rows={6} />
    </SkeletonPage>
  );
}
