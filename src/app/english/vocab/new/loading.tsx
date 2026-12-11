import { SkeletonPage, SkeletonHeader, SkeletonCard } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader />
      <div className="max-w-md">
        <SkeletonCard lines={4} />
      </div>
    </SkeletonPage>
  );
}
