/* eslint-disable react-refresh/only-export-components */
import { useState, type ComponentPropsWithoutRef, type MouseEvent, type ReactNode } from "react"

import { Divider } from "@/registry/design-system/components/Views/Divider"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./floating-tool-bar-onlyicon-phone.css"

const standardMaterialLayerClassNames = [
  "hm-material-style-layer-floating-thin-fill-1",
  "hm-material-style-layer-floating-thin-fill-2",
  "hm-material-style-layer-floating-thin-effect-1",
  "hm-material-style-layer-floating-thin-effect-3",
  "hm-material-style-layer-floating-thin-effect-4",
  "hm-material-style-layer-floating-thin-effect-5",
  "hm-material-style-layer-floating-thin-effect-6",
  "hm-material-style-layer-floating-thin-effect-7",
  "hm-material-style-layer-floating-thin-effect-8",
] as const

const floatingToolBarOnlyiconPhoneVariants = ["3", "4", "5", "6", "纵向-icon"] as const
/** 通透度档位：保留以兼容旧调用；取值被忽略，材质固定为标准档 Light/Blur/FLOATING_THIN */
const floatingToolBarOnlyiconPhoneTransparencies = [
  "标准",
  "高",
  "降档",
  "弱",
] as const
const floatingToolBarOnlyiconPhoneStates = ["Enable", "Activated"] as const

type FloatingToolBarOnlyiconPhoneVariant =
  (typeof floatingToolBarOnlyiconPhoneVariants)[number]
type FloatingToolBarOnlyiconPhoneTransparency =
  (typeof floatingToolBarOnlyiconPhoneTransparencies)[number]
type FloatingToolBarOnlyiconPhoneState =
  (typeof floatingToolBarOnlyiconPhoneStates)[number]

export interface FloatingToolBarOnlyiconPhoneItem {
  icon?: ReactNode
  activatedIcon?: ReactNode
  ariaLabel?: string
  状态?: FloatingToolBarOnlyiconPhoneState
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
}

export interface FloatingToolBarOnlyiconPhoneProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  "属性 1"?: FloatingToolBarOnlyiconPhoneVariant
  /** 通透度：保留以兼容旧调用；取值已忽略，材质固定为标准档（Light/Blur/FLOATING_THIN） */
  通透度?: FloatingToolBarOnlyiconPhoneTransparency
  items?: FloatingToolBarOnlyiconPhoneItem[]
  /** 当前选中项索引（0-based）。传入后组件变为受控模式 */
  selectedIndex?: number
  /** 非受控模式的初始选中项索引（0-based） */
  defaultSelectedIndex?: number
  /** 选中项变化回调，可通过 items[index] 获得具体项 */
  onSelectedIndexChange?: (index: number) => void
  /** @deprecated 请使用 onSelectedIndexChange */
  onActiveChange?: (index: number) => void
}

const DEFAULT_ACTIVE_INDEX = 1

function clampActiveIndex(index: number, count: number) {
  if (count <= 0) return -1
  if (!Number.isFinite(index)) return 0
  return Math.max(0, Math.min(Math.trunc(index), count - 1))
}

const DEFAULT_ITEM_COUNT: Record<FloatingToolBarOnlyiconPhoneVariant, number> = {
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "纵向-icon": 4,
}

function HeartOutlineIcon() {
  return (
    <HMSymbolIcon
      name="heart"
      size={24}
      style={{ fontVariationSettings: '"FILL" 0, "wght" 400, "GRAD" 0, "opsz" 24' }}
    />
  )
}

function HeartFilledIcon() {
  return <HMSymbolIcon name="heart_fill" size={24} />
}

function resolveItems(
  variant: FloatingToolBarOnlyiconPhoneVariant,
  items?: FloatingToolBarOnlyiconPhoneItem[],
): FloatingToolBarOnlyiconPhoneItem[] {
  const count = DEFAULT_ITEM_COUNT[variant]

  if (items?.length) {
    return items.slice(0, count).map((item, index) => ({
      ariaLabel: item.ariaLabel ?? `Tool action ${index + 1}`,
      icon: item.icon ?? <HeartOutlineIcon />,
      activatedIcon: item.activatedIcon ?? <HeartFilledIcon />,
      onClick: item.onClick,
      状态: item.状态,
    }))
  }

  return Array.from({ length: count }, (_, index) => {
    return {
      ariaLabel: `Tool action ${index + 1}`,
      icon: <HeartOutlineIcon />,
      activatedIcon: <HeartFilledIcon />,
    }
  })
}

export function FloatingToolBarOnlyiconPhone({
  "属性 1": variant = "3",
  通透度: transparency = "标准",
  items,
  selectedIndex,
  defaultSelectedIndex = DEFAULT_ACTIVE_INDEX,
  onSelectedIndexChange,
  onActiveChange,
  className,
  ...props
}: FloatingToolBarOnlyiconPhoneProps) {
  const resolvedItems = resolveItems(variant, items)
  const [uncontrolledSelectedIndex, setUncontrolledSelectedIndex] = useState(() =>
    clampActiveIndex(defaultSelectedIndex, resolvedItems.length),
  )
  const resolvedSelectedIndex = clampActiveIndex(
    selectedIndex ?? uncontrolledSelectedIndex,
    resolvedItems.length,
  )

  const finalItems = resolvedItems.map((item, index) => {
    return {
      ...item,
      状态:
        item.状态 ??
        (index === resolvedSelectedIndex
          ? ("Activated" as const)
          : ("Enable" as const)),
    }
  })

  const isVertical = variant === "纵向-icon"

  return (
    <div
      className={cn("hm-floating-toolbar-onlyicon-phone", className)}
      data-selected-index={resolvedSelectedIndex}
      data-transparency={transparency}
      data-variant={variant}
      {...props}
    >
      <div
        className={cn(
          "hm-floating-toolbar-onlyicon-phone__surface",
          isVertical && "hm-floating-toolbar-onlyicon-phone__surface--vertical",
          "hm-material-style-layer-floating-thin-effect-2",
        )}
      >
        {standardMaterialLayerClassNames.map((layerClassName) => (
          <span
            className={cn("hm-material-style-layer", layerClassName)}
            key={layerClassName}
          />
        ))}
        {finalItems.map((item, index) => (
          <div
            className="hm-floating-toolbar-onlyicon-phone__slot"
            data-index={index}
            key={`${variant}-${index}`}
          >
            <button
              aria-label={item.ariaLabel}
              className={cn(
                "hm-floating-toolbar-onlyicon-phone__button",
                item.状态 === "Activated" &&
                  "hm-floating-toolbar-onlyicon-phone__button--activated",
              )}
              onClick={(e) => {
                if (selectedIndex === undefined) {
                  setUncontrolledSelectedIndex(index)
                }
                onSelectedIndexChange?.(index)
                onActiveChange?.(index)
                item.onClick?.(e)
              }}
              type="button"
            >
              <span className="hm-floating-toolbar-onlyicon-phone__icon">
                {item.状态 === "Activated" ? item.activatedIcon : item.icon}
              </span>
            </button>
            {variant === "6" && index === 0 ? (
              <Divider
                方向="vertical"
                尺寸="1"
                颜色="rgba(0, 0, 0, 0.12)"
                aria-hidden="true"
                className="hm-floating-toolbar-onlyicon-phone__divider"
              />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

export {
  floatingToolBarOnlyiconPhoneStates,
  floatingToolBarOnlyiconPhoneTransparencies,
  floatingToolBarOnlyiconPhoneVariants,
}
export type {
  FloatingToolBarOnlyiconPhoneState,
  FloatingToolBarOnlyiconPhoneTransparency,
  FloatingToolBarOnlyiconPhoneVariant,
}
