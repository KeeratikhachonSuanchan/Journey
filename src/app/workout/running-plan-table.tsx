import { RunTagBadge } from "./run-tag-badge";
import type { RunWeek } from "./running-data";

/** Kind of run over distance, so that a week fits across a phone. */
export function RunningPlanTable({ weeks }: { weeks: RunWeek[] }) {
  return (
    <table className="w-full table-fixed text-left">
      <thead>
        <tr className="border-b align-bottom text-xs text-muted-foreground *:pb-1.5 *:font-normal">
          <th scope="col" className="w-13">
            สัปดาห์
          </th>
          <th scope="col">อังคาร</th>
          <th scope="col">ศุกร์</th>
          <th scope="col">
            อาทิตย์ <span className="inline-block">(Long Run)</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {weeks.map((w) => (
          <tr key={w.week} className="align-top *:py-2.5">
            <th scope="row" className="text-base font-semibold">
              {w.week}
            </th>
            {[w.tue, w.fri, w.sun].map((session, i) => (
              <td key={i}>
                <RunTagBadge variant={session.variant} label={session.label} />
                <p className="mt-1 text-base font-semibold">{session.dist}</p>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
