import { SkeletonCard, SkeletonHeader, SkeletonPage } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-5">
      <SkeletonHeader action />
      <SkeletonCard lines={4} />
    </SkeletonPage>
  );
}
