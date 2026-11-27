import type { ButtonHTMLAttributes, ReactNode } from "react"

import { Menu } from "@/registry/design-system/components/Controls/Menu"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import { type SelectOption, useSelectMenu } from "./select-shared"
import "./select-2in1.css"

const select2in1Sizes = ["normal", "small"] as const
const select2in1States = ["Enabled", "Hover", "Pressed", "focused", "Disabled"] as const

type Select2in1Size = (typeof select2in1Sizes)[number]
type Select2in1State = (typeof select2in1States)[number]

interface Select2in1Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled" | "children"> {
  尺寸?: Select2in1Size
  状态?: Select2in1State
  options?: SelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  children?: ReactNode
}

function ArrowBottomFilledIcon() {
  return (
    <span className="hm-select-2in1__arrow">
      <HMSymbolIcon name="arrowtriangle_down_fill" size={16} />
    </span>
  )
}

function ArrowBottomFilledSmallIcon() {
  return (
    <span className="hm-select-2in1__arrow">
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
  state: Select2in1State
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

  return state === "focused" ? "focused" : "Enabled"
}

function Select2in1({
  尺寸: size = "normal",
  状态: state = "Enabled",
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select",
  className,
  children,
  onClick,
  ...props
}: Select2in1Props) {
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
  const displayLabel = interactive ? label : (children ?? placeholder)

  return (
    <div ref={rootRef} className="hm-select-root">
      <button
        type="button"
        className={cn(
          "hm-select-2in1",
          `hm-select-2in1--${size}`,
          `hm-select-2in1--state-${visualState.toLowerCase()}`,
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
        <span className="hm-select-2in1__label">{displayLabel}</span>
        {size === "normal" ? <ArrowBottomFilledIcon /> : <ArrowBottomFilledSmallIcon />}
      </button>

      {open && interactive ? (
        <div className="hm-select-root__menu" id={menuId}>
          <Menu 外观="PC" 菜单类型="PopupMenu" items={menuItems} />
        </div>
      ) : null}
    </div>
  )
}

export { Select2in1, select2in1Sizes, select2in1States }
export type { Select2in1Props, Select2in1Size, Select2in1State }
