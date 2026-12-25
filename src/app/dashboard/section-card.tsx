import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { SectionKey } from "@/components/sections";
import { Card, CardContent } from "@/components/ui/card";

/** One section of the app at a glance, in its line's colour. The title opens the section. */
export function SectionCard({
  line,
  title,
  href,
  children,
}: {
  line: SectionKey;
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Card data-line={line} className="gap-2 pt-2">
      <h2>
        <Link
          href={href}
          className="flex min-h-12 items-center gap-2.5 rounded-xl px-(--card-spacing) text-[1.0625rem] font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          <span aria-hidden className="size-4.5 rounded-full border-[4.5px] border-primary" />
          {title}
          <ChevronRight aria-hidden className="ml-auto size-5 text-muted-foreground" />
        </Link>
      </h2>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
