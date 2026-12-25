"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { SECTIONS, sectionOf } from "./sections";

/** On a phone, every section is one tap away at the bottom of the screen. */
export function BottomNav() {
  const t = useT().nav;
  const section = sectionOf(usePathname());

  return (
    <nav
      data-chrome
      aria-label={t.main}
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-6">
        {SECTIONS.map(({ key, href, icon: Icon }) => {
          const active = key === section;
          return (
            <Link
              key={key}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-15 flex-col items-center justify-center gap-0.5 text-[0.6875rem] leading-tight font-semibold",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              {active && <span aria-hidden className="absolute top-0 h-[3px] w-9 rounded-b-full bg-primary" />}
              <Icon aria-hidden className="size-5.5" strokeWidth={active ? 2.4 : 2} />
              {t.short[key]}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
