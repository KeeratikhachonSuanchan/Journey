import { SkeletonPage, SkeletonHeader, SkeletonCard, SkeletonRows } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader />
      <SkeletonCard lines={3} />
      <SkeletonRows rows={4} />
    </SkeletonPage>
  );
}
