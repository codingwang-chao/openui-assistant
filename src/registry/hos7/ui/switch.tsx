import type { ChangeEvent, ComponentProps } from "react"

import { cn } from "../lib/utils"
import { useFieldControl } from "./field"

const switchClasses = [
  "relative inline-block h-[20px] w-[36px] shrink-0 cursor-pointer appearance-none rounded-[var(--radius-12)] outline-none",
  "bg-(--harmony-comp-background-secondary) checked:bg-primary",
  "transition-colors duration-[calc(var(--motion-duration-fast)*var(--motion-scale))] ease-(--motion-ease-standard)",
  "hover:bg-[linear-gradient(var(--harmony-interactive-hover),var(--harmony-interactive-hover))]",
  "active:bg-[linear-gradient(var(--harmony-interactive-pressed),var(--harmony-interactive-pressed))]",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-2",
  "disabled:pointer-events-none disabled:opacity-40",
  "aria-invalid:shadow-[inset_0_0_0_2px_var(--destructive)]",
  "before:absolute before:top-[2px] before:left-[2px] before:size-[16px] before:rounded-[var(--radius-8)] before:content-['']",
  "before:bg-(--harmony-comp-background-primary-contrary) before:border before:border-(--harmony-comp-background-tertiary)",
  "before:transition-transform before:duration-[calc(var(--motion-duration-fast)*var(--motion-scale))] before:ease-(--motion-ease-standard)",
  "checked:before:translate-x-[16px] checked:before:border-transparent",
  "after:absolute after:top-1/2 after:left-1/2 after:size-[44px] after:-translate-1/2 after:content-['']",
].join(" ")

export interface SwitchProps
  extends Omit<
    ComponentProps<"input">,
    "aria-invalid" | "checked" | "defaultChecked" | "size" | "type"
  > {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  "aria-invalid"?: boolean
}

export function Switch({ className, onChange, onCheckedChange, ...props }: SwitchProps) {
  const control = useFieldControl()

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onCheckedChange?.(event.target.checked)
    onChange?.(event)
  }

  return (
    // eslint-disable-next-line hos7/no-fixed-canvas-cards -- 36x20 is the switch track, a physical control whose size IS its design truth (both numbers are in truth/switch.json). It holds no text and has nothing to reflow, which is the exemption `fixedOver1px` already grants a hairline for the same reason. Judged, not overlooked (RV-197).
    <input
      className={cn(switchClasses, className)}
      data-slot="switch"
      role="switch"
      type="checkbox"
      {...control}
      onChange={handleChange}
      {...props}
    />
  )
}
