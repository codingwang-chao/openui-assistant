import { useState, type ButtonHTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./switch-phone.css"

const switchPhoneSelecteds = ["OFF", "ON"] as const
type SwitchPhoneSelected = (typeof switchPhoneSelecteds)[number]

const switchPhoneStates = ["Enabled", "Hover", "Pressed", "Focus", "Disabled"] as const
type SwitchPhoneState = (typeof switchPhoneStates)[number]

interface SwitchPhoneProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  Selected?: SwitchPhoneSelected
  defaultSelected?: SwitchPhoneSelected
  状态?: SwitchPhoneState
  onValueChange?: (selected: SwitchPhoneSelected) => void
}

function SwitchPhone({
  Selected,
  defaultSelected = "OFF",
  状态 = "Enabled",
  className,
  disabled,
  onValueChange,
  onClick,
  ...props
}: SwitchPhoneProps) {
  const [internalSelected, setInternalSelected] = useState<SwitchPhoneSelected>(defaultSelected)
  const isControlled = Selected !== undefined
  const selected = isControlled ? Selected : internalSelected

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = selected === "ON" ? "OFF" : "ON"
    if (!isControlled) {
      setInternalSelected(next)
    }
    onValueChange?.(next)
    onClick?.(e)
  }

  const selectedClass = {
    OFF: "hm-switch-phone--off",
    ON: "hm-switch-phone--on",
  }[selected]

  const stateClass = {
    Enabled: "hm-switch-phone--enabled",
    Hover: "hm-switch-phone--hover",
    Pressed: "hm-switch-phone--pressed",
    Focus: "hm-switch-phone--focus",
    Disabled: "hm-switch-phone--disabled",
  }[状态]

  return (
    <button
      {...props}
      className={cn("hm-switch-phone", selectedClass, stateClass, className)}
      disabled={disabled ?? 状态 === "Disabled"}
      role="switch"
      aria-checked={selected === "ON"}
      onClick={handleClick}
    >
      <span className="hm-switch-phone__thumb" />
    </button>
  )
}

export { SwitchPhone, switchPhoneSelecteds, switchPhoneStates }
export type { SwitchPhoneProps, SwitchPhoneSelected, SwitchPhoneState }
