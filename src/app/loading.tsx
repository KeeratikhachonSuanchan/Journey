import { SkeletonPage, SkeletonHeader, SkeletonCard } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader />
      <SkeletonCard lines={4} />
      <SkeletonCard lines={3} />
    </SkeletonPage>
  );
}
