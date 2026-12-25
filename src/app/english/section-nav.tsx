import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const LINKS = [
  { key: "overview", href: "/english" },
  { key: "vocab", href: "/english/vocab" },
  { key: "test", href: "/english/test" },
] as const;

// Server-rendered: each page already has the dictionary and knows which tab it
// is on, so this needs neither "use client" nor usePathname. The daily round has
// no tab; the overview's main button opens it.
export function SectionNav({
  active,
  t,
}: {
  /** Left out on a page that has no tab of its own. */
  active?: (typeof LINKS)[number]["key"];
  t: Dictionary["english"];
}) {
  const labels: Record<(typeof LINKS)[number]["key"], string> = {
    overview: t.tabOverview,
    vocab: t.tabVocab,
    test: t.tabTest,
  };

  return (
    <nav data-chrome aria-label={t.title} className="flex gap-6 border-b-[1.5px]">
      {LINKS.map((link) => (
        <Link
          key={link.key}
          href={link.href}
          aria-current={active === link.key ? "page" : undefined}
          className={cn(
            "-mb-[1.5px] flex min-h-11 min-w-11 items-center justify-center border-b-[3px] font-semibold transition-colors",
            active === link.key
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          {labels[link.key]}
        </Link>
      ))}
    </nav>
  );
}
