import { SkeletonPage, SkeletonHeader, SkeletonCard, SkeletonRows, SkeletonHero } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage className="space-y-8">
      <SkeletonHeader action={false} />
      <SkeletonHero />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SkeletonCard lines={2} />
        <SkeletonCard lines={2} />
        <SkeletonCard lines={2} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SkeletonCard lines={2} />
        <SkeletonCard lines={2} />
      </div>
      <SkeletonRows rows={5} />
    </SkeletonPage>
  );
}
