import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/** A page's title, with what belongs beside it. Hidden during a practice session. */
export function PageHeader({
  title,
  sub,
  back,
  children,
}: {
  title: string;
  sub?: React.ReactNode;
  /** The page this one was opened from, when it isn't a section's front page. */
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <header data-chrome>
      {back && (
        <Link
          href={back.href}
          className="-mt-2 -ml-1 inline-flex min-h-11 items-center gap-1 pr-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          <ChevronLeft aria-hidden className="size-4.5" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">{title}</h1>
          {sub && <div className="text-sm text-muted-foreground">{sub}</div>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </header>
  );
}
