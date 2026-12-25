import { Skeleton } from "@/components/ui/skeleton";

/** The practice frame while the round loads, so the site's bars go away once and stay away. */
export default function Loading() {
  return (
    <div
      data-focus
      role="status"
      aria-busy="true"
      aria-label="Loading"
      className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-6 px-5 pt-5 pb-5"
    >
      <Skeleton className="h-2 w-full rounded-full" />
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-11 w-56" />
        <Skeleton className="mt-6 h-40 w-full" />
      </div>
      <Skeleton className="h-13 w-full rounded-full" />
    </div>
  );
}
