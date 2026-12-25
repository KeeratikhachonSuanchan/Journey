import type { BucketName } from "@/lib/finance";

/** The fill that stands for a bucket on every finance page. Its name is always written beside it. */
export const BUCKET_COLOR: Record<BucketName, string> = {
  needs: "bg-needs",
  wants: "bg-wants",
  savings: "bg-savings",
};
