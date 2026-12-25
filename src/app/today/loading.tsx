import { SkeletonHeader, SkeletonPage, SkeletonRows } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader action />
      <SkeletonRows rows={5} />
    </SkeletonPage>
  );
}
