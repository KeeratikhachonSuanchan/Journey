"use client";

import { useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { weekPlan } from "./data";
import { DayDetail, type Place } from "./day-detail";

const SHORT = ["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"];

/**
 * The week as seven stops on one line, the workouts with a thick ring, and the
 * chosen day underneath. Opens on today.
 */
export function WeekSchedule({ today }: { /** 0 = Monday. */ today: number }) {
  const [selected, setSelected] = useState(today);
  const [place, setPlace] = useState<Place>("home");

  return (
    <Tabs.Root value={selected} onValueChange={setSelected} className="space-y-4">
      <Tabs.List aria-label="วันในสัปดาห์" className="grid grid-cols-7 items-start">
        {weekPlan.map((day, i) => {
          const type = day.kind === "rest" ? "พัก" : day.dayType;
          return (
            <Tabs.Tab
              key={day.weekday}
              value={i}
              aria-label={`วัน${day.weekday} ${type}${i === today ? " วันนี้" : ""}`}
              className="cursor-pointer rounded-lg pb-1 text-center text-xs leading-tight text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-active:font-semibold data-active:text-foreground"
            >
              <span
                className="line-cell h-12"
                data-before={i > 0 || undefined}
                data-after={i < weekPlan.length - 1 || undefined}
              >
                <span
                  className="station text-xs font-semibold"
                  data-state={day.kind === "rest" ? "open" : "done"}
                  data-today={i === today || undefined}
                  data-selected={i === selected || undefined}
                >
                  {SHORT[i]}
                </span>
              </span>
              {type}
            </Tabs.Tab>
          );
        })}
      </Tabs.List>
      {weekPlan.map((day, i) => (
        <Tabs.Panel key={day.weekday} value={i} className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {day.kind === "rest" ? (
            <RestDay weekday={day.weekday} index={i} onShow={setSelected} />
          ) : (
            <DayDetail day={day} place={place} onPlaceChange={setPlace} />
          )}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}

function RestDay({ weekday, index, onShow }: { weekday: string; index: number; onShow: (index: number) => void }) {
  const next = weekPlan.findIndex((day, i) => i > index && day.kind !== "rest");
  const nextDay = weekPlan[next];

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">วัน{weekday} พัก</h2>
          {nextDay && nextDay.kind !== "rest" && (
            <p className="text-muted-foreground">
              ครั้งต่อไป วัน{nextDay.weekday} {nextDay.dayType}
            </p>
          )}
        </div>
        {nextDay && (
          <Button variant="outline" onClick={() => onShow(next)}>
            ดูวัน{nextDay.weekday}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
