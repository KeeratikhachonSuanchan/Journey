import { SkeletonCard, SkeletonHeader, SkeletonPage } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-5">
      <SkeletonHeader />
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={3} />
      </div>
    </SkeletonPage>
  );
}
