import { useState, useCallback } from "react"
import type { ButtonHTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./checkbox.css"

/* ── Variant enums (aligned with get_node_dsl variantOptions) ──────── */

const checkBoxTypes = ["phone"] as const
type CheckBoxType = (typeof checkBoxTypes)[number]

const checkBoxSelecteds = ["OFF", "ON"] as const
type CheckBoxSelected = (typeof checkBoxSelecteds)[number]

const checkBoxStates = ["Enabled", "Hover", "Pressed", "Focus", "Disabled"] as const
type CheckBoxState = (typeof checkBoxStates)[number]

/* ── Props ─────────────────────────────────────────────────────────── */

interface CheckBoxProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "type"> {
  /** Checkbox shape type — "phone": circle (cornerRadius 12/10) */
  type?: CheckBoxType
  Selected?: CheckBoxSelected
  defaultSelected?: CheckBoxSelected
  状态?: CheckBoxState
  onClick?: (next: CheckBoxSelected) => void
}

/* ── Component ─────────────────────────────────────────────────────── */

function CheckBox({
  type = "phone",
  Selected: controlledSelected,
  defaultSelected = "OFF",
  状态 = "Enabled",
  className,
  disabled,
  onClick,
  ...props
}: CheckBoxProps) {
  const [internalSelected, setInternalSelected] = useState<CheckBoxSelected>(defaultSelected)

  const isControlled = controlledSelected !== undefined
  const Selected = isControlled ? controlledSelected : internalSelected

  const isDisabled = disabled || 状态 === "Disabled"

  const handleClick = useCallback(() => {
    if (isDisabled) return
    const next: CheckBoxSelected = Selected === "ON" ? "OFF" : "ON"
    onClick?.(next)
    if (!isControlled) {
      setInternalSelected(next)
    }
  }, [Selected, isDisabled, onClick, isControlled])

  const typeClass = `hm-checkbox--${type}`

  const selectedClass = Selected === "ON" ? "hm-checkbox--on" : "hm-checkbox--off"

  const stateClass = {
    Enabled: "hm-checkbox--enabled",
    Hover: "hm-checkbox--hover",
    Pressed: "hm-checkbox--pressed",
    Focus: "hm-checkbox--focus",
    Disabled: "hm-checkbox--disabled",
  }[状态]

  return (
    <button
      type="button"
      className={cn("hm-checkbox", typeClass, selectedClass, stateClass, className)}
      disabled={isDisabled}
      role="checkbox"
      aria-checked={Selected === "ON"}
      onClick={handleClick}
      {...props}
    >
      <span className="hm-checkbox__box">
        {Selected === "ON" && (
          <HMSymbolIcon
            className="hm-checkbox__checkmark"
            name="checkmark"
            size={18}
            style={{ color: "var(--checkbox-check-color)", height: 17 }}
          />
        )}
      </span>
      {状态 === "Hover" && (
        <span className="hm-checkbox__overlay hm-checkbox__overlay--hover" />
      )}
      {状态 === "Pressed" && (
        <span className="hm-checkbox__overlay hm-checkbox__overlay--pressed" />
      )}
    </button>
  )
}

export { CheckBox, checkBoxTypes, checkBoxSelecteds, checkBoxStates }
export type { CheckBoxProps, CheckBoxType, CheckBoxSelected, CheckBoxState }
