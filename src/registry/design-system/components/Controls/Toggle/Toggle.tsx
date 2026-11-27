import type { ButtonHTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./toggle.css"

const toggleStates = ["Enabled", "Hover", "Pressed", "Focus", "Disabled"] as const
type ToggleState = (typeof toggleStates)[number]

const toggleTypes = ["Selected", "Unselected"] as const
type ToggleType = (typeof toggleTypes)[number]

interface ToggleProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  状态?: ToggleState
  类型?: ToggleType
}

function Toggle({
  状态 = "Enabled",
  类型 = "Unselected",
  className,
  children,
  disabled,
  ...props
}: ToggleProps) {
  const stateClass = {
    Enabled: "hm-toggle--enabled",
    Hover: "hm-toggle--hover",
    Pressed: "hm-toggle--pressed",
    Focus: "hm-toggle--focus",
    Disabled: "hm-toggle--disabled",
  }[状态]

  const typeClass = {
    Selected: "hm-toggle--selected",
    Unselected: "hm-toggle--unselected",
  }[类型]

  return (
    <button
      className={cn("hm-toggle", stateClass, typeClass, className)}
      disabled={disabled ?? 状态 === "Disabled"}
      {...props}
    >
      {children ?? "状态按钮"}
    </button>
  )
}

export { Toggle, toggleStates, toggleTypes }
export type { ToggleProps, ToggleState, ToggleType }
