import { SkeletonCard, SkeletonHeader, SkeletonPage, SkeletonRows } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-5">
      <SkeletonHeader action />
      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr] lg:gap-6">
        <div className="space-y-4 lg:space-y-6">
          <SkeletonCard lines={5} />
          <SkeletonCard lines={6} />
          <SkeletonRows rows={5} />
        </div>
        <div className="space-y-4 lg:space-y-6">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      </div>
    </SkeletonPage>
  );
}
