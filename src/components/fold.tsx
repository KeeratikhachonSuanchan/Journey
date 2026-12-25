"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const TITLE = "text-[1.0625rem] leading-snug font-semibold";

/**
 * Something needed now and then, folded behind its title. With `openOnWide` it
 * is always open from `lg` up, where there is room beside the main column.
 */
export function Fold({
  title,
  sub,
  defaultOpen = false,
  openOnWide = false,
  className,
  children,
}: {
  title: string;
  sub?: string;
  defaultOpen?: boolean;
  openOnWide?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <section className={cn("rounded-xl bg-card text-card-foreground [--station-ground:var(--card)]", className)}>
      <h2 className={cn(openOnWide && "lg:hidden")}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-15 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-5 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span>
            <span className={cn("block", TITLE)}>{title}</span>
            {sub && <span className="block text-sm font-normal text-muted-foreground">{sub}</span>}
          </span>
          <ChevronDown
            aria-hidden
            className={cn("size-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
          />
        </button>
      </h2>
      {openOnWide && <h2 className={cn("hidden px-5 pt-5 pb-3 lg:block", TITLE)}>{title}</h2>}
      <div id={id} className={cn("px-5 pb-5", !open && "hidden", openOnWide && "lg:block")}>
        {children}
      </div>
    </section>
  );
}
