import { SkeletonHeader, SkeletonPage, SkeletonRows } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader action />
      <div className="grid items-start gap-8 lg:grid-cols-2">
        {[5, 4].map((rows) => (
          <div key={rows} className="space-y-3">
            <SkeletonHeader action />
            <SkeletonRows rows={rows} />
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}
