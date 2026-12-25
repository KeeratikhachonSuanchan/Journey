import { CirclePlay } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { cn } from "@/lib/utils";
import type { ExerciseTag } from "./data";

export type PlanRow = {
  title: string;
  /** How much of it: sets and reps, a time or a distance. */
  amount: string;
  note: string;
  videoUrl?: string;
  tags?: ExerciseTag[];
};

const TAG: Record<ExerciseTag, { label: string; className?: string }> = {
  cable: { label: "cable" },
  acl: { label: "ACL", className: "border-warning/50 text-warning" },
};

/** What to do, how much and how, readable on a phone at arm's length. */
export function PlanList({ rows }: { rows: PlanRow[] }) {
  return (
    <ul className="divide-y">
      {rows.map((row) => (
        <li key={row.title} className="py-3.5 first:pt-0 last:pb-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="text-base leading-snug font-semibold">{row.title}</h3>
                {row.tags?.map((tag) => (
                  <Badge key={tag} variant="outline" className={cn(TAG[tag].className)}>
                    {TAG[tag].label}
                  </Badge>
                ))}
              </div>
              <p className="text-base font-semibold text-primary">{row.amount}</p>
            </div>
            {row.videoUrl && (
              <LinkButton
                href={row.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                className="px-3.5"
                aria-label={`ดูวิดีโอ ${row.title}`}
              >
                <CirclePlay />
                วิดีโอ
              </LinkButton>
            )}
          </div>
          <p className="mt-1 text-muted-foreground">{row.note}</p>
        </li>
      ))}
    </ul>
  );
}
