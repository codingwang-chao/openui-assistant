import { useState } from "react"
import type { ButtonHTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./radio-phone.css"

const radioPhoneSelecteds = ["OFF", "ON"] as const
type RadioPhoneSelected = (typeof radioPhoneSelecteds)[number]

const radioPhoneStates = ["Enabled", "Hover", "Focus", "Disabled"] as const
type RadioPhoneState = (typeof radioPhoneStates)[number]

interface RadioPhoneProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  Selected?: RadioPhoneSelected
  defaultSelected?: RadioPhoneSelected
  状态?: RadioPhoneState
  onValueChange?: (selected: RadioPhoneSelected) => void
}

function RadioPhone({
  Selected,
  defaultSelected = "OFF",
  状态 = "Enabled",
  className,
  disabled,
  onValueChange,
  onClick,
  ...props
}: RadioPhoneProps) {
  const [internalSelected, setInternalSelected] = useState<RadioPhoneSelected>(defaultSelected)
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
    OFF: "hm-radio-phone--off",
    ON: "hm-radio-phone--on",
  }[selected]

  const stateClass = {
    Enabled: "hm-radio-phone--enabled",
    Hover: "hm-radio-phone--hover",
    Focus: "hm-radio-phone--focus",
    Disabled: "hm-radio-phone--disabled",
  }[状态]

  return (
    <button
      {...props}
      className={cn("hm-radio-phone", selectedClass, stateClass, className)}
      disabled={disabled ?? 状态 === "Disabled"}
      role="radio"
      aria-checked={selected === "ON"}
      onClick={handleClick}
    >
      <span className="hm-radio-phone__outer">
        {selected === "ON" && (
          <HMSymbolIcon
            className="hm-radio-phone__check"
            name="checkmark"
            size={18}
            style={{ color: "var(--radio-phone-check-color)", height: 17 }}
          />
        )}
      </span>
      {状态 === "Hover" && <span className="hm-radio-phone__hover-overlay" />}
    </button>
  )
}

export { RadioPhone, radioPhoneSelecteds, radioPhoneStates }
export type { RadioPhoneProps, RadioPhoneSelected, RadioPhoneState }
