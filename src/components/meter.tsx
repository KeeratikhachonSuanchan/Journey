import { cn } from "@/lib/utils";

/**
 * A labelled bar: what it measures on the left, the figure on the right. The
 * bar repeats the figure, so screen readers get the words only.
 */
export function Meter({
  label,
  value,
  parts,
  className,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Filled from the left, each a share of the whole from 0 to 1. */
  parts: { share: number; className?: string }[];
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="font-semibold">{label}</span>
        <span className="text-right text-muted-foreground tabular-nums">{value}</span>
      </div>
      <div aria-hidden className="flex h-2.5 overflow-hidden rounded-full bg-border">
        {parts.map((part, i) => (
          <div
            key={i}
            className={cn("h-full bg-primary", part.className)}
            style={{ width: `${Math.min(1, Math.max(0, part.share)) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
}
