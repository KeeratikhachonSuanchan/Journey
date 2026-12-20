export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { buildPreviewRound } from "./fixture";
import { RoundPreview } from "./round-preview";

/** Dev only: plays a sample round against a pretend save, so the real round of the day is never created. */
export default async function RoundPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ fail?: string | string[] }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { fail } = await searchParams;
  const failOnce = fail === "1";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Round preview (dev only, nothing is saved)</span>
        <Link href={failOnce ? "/english/review/preview" : "/english/review/preview?fail=1"} className="underline">
          {failOnce ? "normal saves" : "fail the 3rd save"}
        </Link>
      </div>
      <RoundPreview key={String(failOnce)} round={buildPreviewRound()} failOnce={failOnce} />
    </div>
  );
}
