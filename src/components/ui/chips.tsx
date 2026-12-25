import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * One choice of a few, all in view and one tap away: radio buttons drawn as
 * pills. Works inside a form through `name`, or controlled with `value`.
 */
function Chips<T extends string>({
  name,
  label,
  hideLabel = false,
  options,
  value,
  defaultValue,
  onValueChange,
  required,
  className,
}: {
  name: string
  label: React.ReactNode
  hideLabel?: boolean
  options: { value: T; label: React.ReactNode }[]
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  required?: boolean
  className?: string
}) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className={hideLabel ? "sr-only" : "mb-1.5 text-sm font-medium"}>{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-input px-3.5 text-sm font-semibold transition-colors select-none hover:bg-foreground/6 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              required={required}
              className="absolute inset-0 size-full cursor-pointer rounded-full opacity-0"
              {...(value !== undefined ? { checked: value === option.value } : { defaultChecked: defaultValue === option.value })}
              onChange={onValueChange && (() => onValueChange(option.value))}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export { Chips }
