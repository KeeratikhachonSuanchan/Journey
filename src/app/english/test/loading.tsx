import { SkeletonCard, SkeletonHeader, SkeletonPage, SkeletonTabs } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-5">
      <SkeletonHeader />
      <SkeletonTabs />
      <div className="max-w-2xl">
        <SkeletonCard lines={5} />
      </div>
    </SkeletonPage>
  );
}
