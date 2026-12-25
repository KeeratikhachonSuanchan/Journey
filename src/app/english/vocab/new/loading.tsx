import { SkeletonCard, SkeletonHeader, SkeletonPage, SkeletonTabs } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-5">
      <SkeletonHeader />
      <SkeletonTabs />
      <div className="max-w-xl">
        <SkeletonCard lines={6} />
      </div>
    </SkeletonPage>
  );
}
