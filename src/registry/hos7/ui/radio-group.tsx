import { createContext, useContext, useId, useMemo, useState } from "react"
import type { ComponentProps } from "react"

import { cn } from "../lib/utils"
import { useFieldControl } from "./field"

interface RadioGroupContextValue {
  name: string
  value: string | undefined
  disabled: boolean
  select: (value: string) => void
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

export interface RadioGroupProps extends Omit<ComponentProps<"div">, "onChange"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  name?: string
  disabled?: boolean
}

export function RadioGroup({
  className,
  defaultValue,
  disabled = false,
  name,
  onValueChange,
  value,
  ...props
}: RadioGroupProps) {
  const generatedName = useId()
  const [internalValue, setInternalValue] = useState(defaultValue)
  const selected = value !== undefined ? value : internalValue
  const control = useFieldControl()

  const contextValue = useMemo<RadioGroupContextValue>(
    () => ({
      name: name ?? generatedName,
      value: selected,
      disabled,
      select: (next: string) => {
        if (value === undefined) setInternalValue(next)
        onValueChange?.(next)
      },
    }),
    [disabled, generatedName, name, onValueChange, selected, value]
  )

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <div
        className={cn("flex w-full flex-col gap-3", className)}
        data-slot="radio-group"
        role="radiogroup"
        {...control}
        {...props}
      />
    </RadioGroupContext.Provider>
  )
}

const itemClasses = [
  "relative m-0 size-6 shrink-0 cursor-pointer appearance-none rounded-[var(--radius-12)] outline-none",
  "before:absolute before:inset-[2px] before:rounded-[var(--radius-10)] before:border before:border-solid before:border-(--harmony-icon-tertiary) before:content-['']",
  "before:transition-colors before:duration-[calc(var(--motion-duration-fast)*var(--motion-scale))]",
  "checked:before:border-transparent checked:before:bg-primary",
  "checked:before:bg-[radial-gradient(circle,var(--harmony-comp-background-primary-contrary)_0_4px,transparent_4.5px),radial-gradient(circle_at_50%_calc(50%_+_1.41px),color-mix(in_oklab,var(--foreground)_10%,transparent)_0_4px,transparent_5.4px)]",
  "after:absolute after:tap-extend-[12px] after:content-['']",
  "[[aria-invalid=true]_&]:shadow-[inset_0_0_0_2px_var(--destructive)]",
  "hover:bg-(--harmony-interactive-hover) active:bg-(--harmony-interactive-pressed)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-0",
  "disabled:pointer-events-none disabled:opacity-40",
].join(" ")

export interface RadioGroupItemProps
  extends Omit<
    ComponentProps<"input">,
    "checked" | "defaultChecked" | "defaultValue" | "name" | "onChange" | "type" | "value"
  > {
  value: string
}

export function RadioGroupItem({ className, disabled, value, ...props }: RadioGroupItemProps) {
  const group = useContext(RadioGroupContext)
  if (!group) {
    throw new Error(
      "RadioGroupItem must render inside a RadioGroup — the group owns the shared " +
        "name, and a radio without it is a selection of one."
    )
  }
  return (
    <input
      className={cn(itemClasses, className)}
      data-slot="radio-group-item"
      type="radio"
      name={group.name}
      value={value}
      checked={group.value === value}
      disabled={group.disabled || disabled}
      onChange={() => group.select(value)}
      {...props}
    />
  )
}
