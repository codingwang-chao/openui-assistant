import type { ButtonHTMLAttributes } from "react"

import { Menu } from "@/registry/design-system/components/Controls/Menu"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import { type SelectOption, useSelectMenu } from "../Select/select-shared"
import type {
  FloatingSelectPhoneOpacity,
  FloatingSelectPhoneSize,
  FloatingSelectPhoneState,
} from "./floating-select-phone.constants"
import "./floating-select-phone.css"

const standardMaterialLayerClassNames = [
  "hm-material-style-layer-floating-ultra-thin-fill-1",
  "hm-material-style-layer-floating-ultra-thin-fill-2",
  "hm-material-style-layer-floating-ultra-thin-effect-1",
  "hm-material-style-layer-floating-ultra-thin-effect-3",
  "hm-material-style-layer-floating-ultra-thin-effect-4",
  "hm-material-style-layer-floating-ultra-thin-effect-5",
  "hm-material-style-layer-floating-ultra-thin-effect-6",
  "hm-material-style-layer-floating-ultra-thin-effect-7",
  "hm-material-style-layer-floating-ultra-thin-effect-8",
] as const

interface FloatingSelectPhoneProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "disabled"> {
  尺寸?: FloatingSelectPhoneSize
  状态?: FloatingSelectPhoneState
  通透度?: FloatingSelectPhoneOpacity
  文本?: string
  options?: SelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
}

function FloatingSelectPhone({
  尺寸: size = "Medium",
  状态: state = "Enabled",
  通透度: opacity = "标准",
  文本: label = "Select",
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  className,
  onClick,
  ...props
}: FloatingSelectPhoneProps) {
  const isDisabled = state === "Disabled"
  const { interactive, label: selectedLabel, menuId, menuItems, open, rootRef, toggle } =
    useSelectMenu({
      options,
      value,
      defaultValue,
      onValueChange,
      placeholder: placeholder ?? label,
      disabled: isDisabled,
    })
  const visualState = resolveVisualState({ interactive, open, state })
  const rawLabel = interactive ? selectedLabel : label
  const displayLabel = formatSmallLabel(rawLabel, size)
  const useStandardMaterialLayers = opacity === "标准"

  return (
    <div ref={rootRef} className="hm-floating-select-phone-root">
      <button
        type="button"
        className={cn(
          "hm-floating-select-phone",
          `hm-floating-select-phone--size-${size.toLowerCase()}`,
          `hm-floating-select-phone--state-${visualState.toLowerCase()}`,
          `hm-floating-select-phone--opacity-${getOpacityClassName(opacity)}`,
          useStandardMaterialLayers &&
            "hm-material-style-layer-floating-ultra-thin-effect-2",
          className,
        )}
        aria-disabled={isDisabled || undefined}
        aria-expanded={interactive ? open : undefined}
        aria-haspopup={interactive ? "listbox" : undefined}
        aria-controls={interactive && open ? menuId : undefined}
        data-size={size}
        data-state={visualState}
        data-opacity={opacity}
        disabled={isDisabled}
        onClick={(event) => {
          if (interactive) {
            toggle()
          }

          onClick?.(event)
        }}
        {...props}
      >
        {useStandardMaterialLayers
          ? standardMaterialLayerClassNames.map((layerClassName) => (
              <span
                className={cn("hm-material-style-layer", layerClassName)}
                key={layerClassName}
              />
            ))
          : null}
        <span className="hm-floating-select-phone__content">
          <span className="hm-floating-select-phone__label" aria-label={rawLabel}>
            {displayLabel}
          </span>
          <ArrowDownIcon />
        </span>
      </button>

      {open && interactive ? (
        <div className="hm-floating-select-phone-root__menu" id={menuId}>
          <Menu 外观="PC" 菜单类型="PopupMenu" items={menuItems} />
        </div>
      ) : null}
    </div>
  )
}

function formatSmallLabel(label: string, size: FloatingSelectPhoneSize) {
  if (size !== "Small" || label.length <= 2) {
    return label
  }

  return `${label.slice(0, 2)}...`
}

function getOpacityClassName(opacity: FloatingSelectPhoneOpacity) {
  const classNames: Record<FloatingSelectPhoneOpacity, string> = {
    弱: "weak",
    降档: "downgraded",
    高: "high",
    标准: "standard",
  }

  return classNames[opacity]
}

function resolveVisualState({
  interactive,
  open,
  state,
}: {
  interactive: boolean
  open: boolean
  state: FloatingSelectPhoneState
}) {
  if (state === "Disabled") {
    return state
  }

  if (!interactive) {
    return state
  }

  return open ? "Pressed" : state
}

function ArrowDownIcon({ className }: { className?: string }) {
  return (
    <span className={cn("hm-floating-select-phone__arrow", className)}>
      <HMSymbolIcon name="arrowtriangle_down_fill" size={16} />
    </span>
  )
}

export { FloatingSelectPhone }
export type { FloatingSelectPhoneProps }
