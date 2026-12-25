import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RunVariant } from "./running-data";

// The harder the run, the more of the section's colour; the race itself is in ink.
const LOOK: Record<RunVariant, string> = {
  easy: "border-input text-foreground",
  tempo: "border-primary text-primary",
  long: "border-primary bg-primary text-primary-foreground",
  rest: "border-dashed border-input text-muted-foreground",
  race: "border-foreground bg-foreground text-background",
};

export function RunTagBadge({ variant, label }: { variant: RunVariant; label: string }) {
  return (
    // "Easy shakeout" is wider than a phone's column, so a long name takes two lines.
    <Badge
      variant="outline"
      className={cn("h-auto min-h-6 max-w-full py-0.5 text-left leading-tight whitespace-normal", LOOK[variant])}
    >
      {label}
    </Badge>
  );
}
