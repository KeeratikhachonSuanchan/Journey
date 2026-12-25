"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { LiveClock } from "./live-clock";
import { LocaleToggle } from "./locale-toggle";
import { SECTIONS, sectionOf } from "./sections";
import { ThemeToggle } from "./theme-toggle";

/**
 * The top bar. `data-section` is what gives the whole page its line colour
 * (globals.css). On a phone the links live in BottomNav instead.
 */
export function Nav() {
  const t = useT().nav;
  const section = sectionOf(usePathname());

  return (
    <header
      data-chrome
      data-section={section}
      className="sticky top-0 z-40 bg-background pt-[env(safe-area-inset-top)] md:border-b"
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 md:h-16 md:px-6">
        <Link href="/dashboard" className="flex h-11 items-center text-lg font-bold">
          Journey
        </Link>
        <nav aria-label={t.main} className="hidden flex-1 md:flex">
          {SECTIONS.map(({ key, href }) => {
            const active = key === section;
            return (
              <Link
                key={key}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && <span aria-hidden className="size-3.5 rounded-full border-[3.5px] border-primary" />}
                {t[key]}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center">
          <LiveClock className="mr-2 hidden lg:flex" />
          <LocaleToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
