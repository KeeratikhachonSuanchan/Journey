"use client";

import { useState } from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { format, parseISO } from "date-fns";
import { enUS, th } from "date-fns/locale";
import { CalendarIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/dates";
import { useLocale, useT } from "@/lib/i18n/context";

export function DatePicker({
  name,
  defaultValue,
  required,
  placeholder,
  id,
  className,
}: {
  name: string;
  defaultValue?: string | null;
  required?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}) {
  const t = useT().common;
  const locale = useLocale();
  const dfnsLocale = locale === "th" ? th : enUS;

  const [value, setValue] = useState<Date | undefined>(
    defaultValue ? parseISO(defaultValue) : undefined
  );
  const [month, setMonth] = useState<Date>(value ?? new Date());
  const [open, setOpen] = useState(false);

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <div className="relative" data-slot="date-picker">
        <PopoverPrimitive.Trigger
          id={id}
          render={
            <Button
              type="button"
              variant="outline"
              className={cn(
                "w-full justify-start gap-2 rounded-lg bg-background px-3 text-base font-normal",
                !value && "text-muted-foreground",
                className
              )}
            />
          }
        >
          <CalendarIcon className="size-4 shrink-0" />
          {value ? format(value, "d MMM yyyy", { locale: dfnsLocale }) : (placeholder ?? t.pickDate)}
        </PopoverPrimitive.Trigger>
        {value && !required && (
          <button
            type="button"
            aria-label={t.clearDate}
            className="absolute top-1/2 right-0 grid size-11 -translate-y-1/2 cursor-pointer place-items-center text-muted-foreground hover:text-foreground"
            onClick={(e) => {
              e.stopPropagation();
              setValue(undefined);
            }}
          >
            <XIcon className="size-4" />
          </button>
        )}
      </div>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner
          side="bottom"
          align="start"
          sideOffset={4}
          className="isolate z-50"
        >
          <PopoverPrimitive.Popup
            data-slot="date-picker-content"
            className="origin-(--transform-origin) rounded-xl border bg-popover text-popover-foreground shadow-lg duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          >
            <Calendar
              selected={value}
              month={month}
              onMonthChange={setMonth}
              onSelect={(day) => {
                setValue(day);
                setOpen(false);
              }}
            />
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>

      <input
        type="date"
        name={name}
        required={required}
        value={value ? formatDate(value) : ""}
        onChange={() => {}}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />
    </PopoverPrimitive.Root>
  );
}
