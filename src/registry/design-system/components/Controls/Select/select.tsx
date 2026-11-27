import type { ButtonHTMLAttributes } from "react"

import { Menu } from "@/registry/design-system/components/Controls/Menu"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import { type SelectOption, useSelectMenu } from "./select-shared"
import "./select.css"

const selectSizes = ["Medium", "Small"] as const
const selectStates = ["Enabled", "Hover", "Pressed", "Focused", "Disabled"] as const

type SelectSize = (typeof selectSizes)[number]
type SelectState = (typeof selectStates)[number]

interface SelectProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled" | "children"> {
  尺寸?: SelectSize
  状态?: SelectState
  options?: SelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
}

function ArrowDownIcon({ className }: { className?: string }) {
  return (
    <span className={cn("hm-select-phone__arrow", className)}>
      <HMSymbolIcon name="arrowtriangle_down_fill" size={16} />
    </span>
  )
}

function resolveVisualState({
  interactive,
  open,
  state,
}: {
  interactive: boolean
  open: boolean
  state: SelectState
}) {
  if (state === "Disabled") {
    return state
  }

  if (!interactive) {
    return state
  }

  if (open) {
    return "Pressed"
  }

  return state === "Focused" ? "Focused" : "Enabled"
}

function Select({
  尺寸: size = "Medium",
  状态: state = "Enabled",
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select",
  className,
  onClick,
  ...props
}: SelectProps) {
  const isDisabled = state === "Disabled"
  const { interactive, label, menuId, menuItems, open, rootRef, toggle } = useSelectMenu({
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    disabled: isDisabled,
  })
  const visualState = resolveVisualState({ interactive, open, state })
  const displayLabel = formatSmallLabel(interactive ? label : "Select", size)

  return (
    <div ref={rootRef} className="hm-select-root">
      <button
        type="button"
        className={cn(
          "hm-select-phone",
          `hm-select-phone--${size.toLowerCase()}`,
          `hm-select-phone--state-${visualState.toLowerCase()}`,
          className,
        )}
        aria-disabled={isDisabled || undefined}
        aria-expanded={interactive ? open : undefined}
        aria-haspopup={interactive ? "listbox" : undefined}
        aria-controls={interactive && open ? menuId : undefined}
        disabled={isDisabled}
        data-size={size}
        data-state={visualState}
        onClick={(event) => {
          if (interactive) {
            toggle()
          }

          onClick?.(event)
        }}
        {...props}
      >
        <span className="hm-select-phone__label" aria-label={interactive ? label : "Select"}>
          {displayLabel}
        </span>
        <ArrowDownIcon />
      </button>

      {open && interactive ? (
        <div className="hm-select-root__menu" id={menuId}>
          <Menu 外观="PC" 菜单类型="PopupMenu" items={menuItems} />
        </div>
      ) : null}
    </div>
  )
}

function formatSmallLabel(label: string, size: SelectSize) {
  if (size !== "Small" || label.length <= 2) {
    return label
  }

  return `${label.slice(0, 2)}...`
}

export { Select, selectSizes, selectStates }
export type { SelectProps, SelectSize, SelectState, SelectOption }
