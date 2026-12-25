import { Fold } from "@/components/fold";
import { Card, CardContent } from "@/components/ui/card";
import { FactList } from "./fact-list";
import { RunTagBadge } from "./run-tag-badge";
import { runHeroStats, runHeroSub, runLegend, runPhases, runRules } from "./running-data";
import { RunningPlanTable } from "./running-plan-table";

export function RunningPlan() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">จาก 10K pace 7&apos; สู่ Half Marathon</h2>
        <p className="text-muted-foreground">วันแข่ง 28 พ.ย. 2026</p>
        <p className="mt-2 max-w-2xl">{runHeroSub}</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr] lg:gap-8">
        {/* First on a phone: the table's words are explained here. */}
        <div className="space-y-4 lg:col-start-2">
          <Fold title="สัญลักษณ์ในตาราง" openOnWide>
            <ul className="space-y-3">
              {runLegend.map((item) => (
                <li key={item.variant} className="flex items-center gap-3">
                  <span className="w-16 shrink-0">
                    <RunTagBadge variant={item.variant} label={item.label} />
                  </span>
                  {item.desc}
                </li>
              ))}
            </ul>
          </Fold>
          <Fold title="กฎเหล็ก 4 ข้อ" openOnWide>
            <ul className="space-y-3.5">
              {runRules.map((rule) => (
                <li key={rule.lead}>
                  <h3 className="font-semibold">{rule.lead}</h3>
                  <p className="text-muted-foreground">{rule.rest}</p>
                </li>
              ))}
            </ul>
          </Fold>
          <Fold title="ภาพรวมของแผน" openOnWide>
            <FactList facts={runHeroStats} />
          </Fold>
        </div>

        <ol className="space-y-8 lg:col-start-1 lg:row-start-1">
          {runPhases.map((phase, i) => (
            <li key={phase.num}>
              <h3 className="flex items-center gap-3 text-lg font-semibold">
                <span aria-hidden className="station text-sm" data-state="done">
                  {i + 1}
                </span>
                <span>
                  <span className="sr-only">{phase.num} </span>
                  {phase.title}
                </span>
              </h3>
              <p className="mt-1.5 mb-3 text-muted-foreground">{phase.note}</p>
              <Card>
                <CardContent>
                  <RunningPlanTable weeks={phase.weeks} />
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
