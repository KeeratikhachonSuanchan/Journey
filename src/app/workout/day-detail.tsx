import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { DualModeDay, Exercise, SingleModeDay } from "./data";
import { PlanList, type PlanRow } from "./plan-list";

export type Place = "home" | "gym";

const exerciseRows = (exercises: Exercise[]): PlanRow[] =>
  exercises.map(({ name, sets, ...rest }) => ({ title: name, amount: sets, ...rest }));

/** One day's workout. Where it is done is kept by the caller, so it stays when the day changes. */
export function DayDetail({
  day,
  place,
  onPlaceChange,
}: {
  day: DualModeDay | SingleModeDay;
  place: Place;
  onPlaceChange: (place: Place) => void;
}) {
  return (
    <Card>
      <CardContent className="space-y-4">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="text-lg font-semibold">{day.title}</h2>
            <Badge variant="outline">{day.badge}</Badge>
            {day.kind === "dual" && day.aclAware && (
              <Badge variant="outline" className="border-warning/50 text-warning">
                ACL Aware
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground">{day.subtitle}</p>
        </div>
        {day.kind === "dual" ? (
          <Tabs value={place} onValueChange={onPlaceChange} className="gap-4">
            <TabsList className="w-full sm:w-fit">
              <TabsTrigger value="home">ที่ห้อง</TabsTrigger>
              <TabsTrigger value="gym">ฟิตเนสคอนโด</TabsTrigger>
            </TabsList>
            <TabsContent value="home">
              <PlanList rows={exerciseRows(day.home)} />
            </TabsContent>
            <TabsContent value="gym">
              <PlanList rows={exerciseRows(day.gym)} />
            </TabsContent>
          </Tabs>
        ) : (
          <>
            <PlanList rows={day.rows.map(({ label, duration, note }) => ({ title: label, amount: duration, note }))} />
            {day.tip && <p className="border-t pt-3.5">{day.tip}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}
