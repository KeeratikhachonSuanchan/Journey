"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

/** More stops than this would blur together, so a long session gets a plain bar. */
const MAX_STOPS = 24;

/**
 * The whole-screen frame of a practice session, shared by the daily round and
 * the vocabulary test: a way out and the progress line on top, then a FocusBody
 * and a FocusAction. `data-focus` hides the site's own bars (globals.css).
 */
export function FocusFrame({
  progress,
  notice,
  children,
}: {
  progress?: { done: number; total: number };
  /** Shown under the top bar, such as a save that failed. */
  notice?: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = useT().english;
  return (
    <div data-focus className="flex min-h-dvh flex-col md:justify-center">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col md:min-h-[min(46rem,100dvh)] md:flex-none">
        <header className="sticky top-0 z-10 flex items-center gap-1 bg-background pt-[max(0.5rem,env(safe-area-inset-top))] pr-5 pb-1 pl-2">
          <Link
            href="/english"
            aria-label={t.focusClose}
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "text-muted-foreground")}
          >
            <X />
          </Link>
          {progress && <ProgressLine {...progress} />}
        </header>
        {notice && <div className="px-5 pt-1">{notice}</div>}
        {children}
      </div>
    </div>
  );
}

function ProgressLine({ done, total }: { done: number; total: number }) {
  const t = useT().english;
  return (
    <>
      <div
        role="progressbar"
        aria-label={t.focusProgress(done, total)}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="min-w-0 flex-1"
      >
        {total <= MAX_STOPS ? (
          <div className="stops">
            {Array.from({ length: total }, (_, i) => (
              <i key={i} data-state={i < done ? "done" : i === done ? "at" : undefined} />
            ))}
          </div>
        ) : (
          <div className="relative h-1.5 rounded-full bg-border">
            <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${(done / total) * 100}%` }} />
          </div>
        )}
      </div>
      <span aria-hidden className="ml-3 text-xs font-semibold text-muted-foreground tabular-nums">
        {done}/{total}
      </span>
    </>
  );
}

/** What the player looks at, centred in the space the bars leave. */
export function FocusBody({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-1 flex-col items-center justify-center gap-4 px-5 py-3 text-center", className)}>
      {children}
    </div>
  );
}

/** The bottom slot. It keeps its height when empty, so the button never moves between steps. */
export function FocusAction({ children }: { children?: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 bg-background px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="flex min-h-13 items-center justify-center gap-3">{children}</div>
    </div>
  );
}

/** The one main button of a step. Enter presses it, unless a control has focus and answers Enter itself. */
export function MainAction({
  onPress,
  disabled = false,
  variant,
  children,
}: {
  onPress: () => void;
  disabled?: boolean;
  variant?: "default" | "outline";
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (disabled) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Enter" || event.repeat || event.defaultPrevented) return;
      if (isControl(event.target)) return;
      event.preventDefault();
      onPress();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onPress, disabled]);

  return (
    <Button size="lg" variant={variant} className="flex-1" disabled={disabled} onClick={onPress}>
      {children}
    </Button>
  );
}

/** Whether a key pressed on `target` belongs to that control rather than to the page. */
export function isControl(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest("a, button, input, select, textarea, summary") !== null;
}
