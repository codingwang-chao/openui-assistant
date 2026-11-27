/* eslint-disable react-refresh/only-export-components */
import { useState, useCallback, type HTMLAttributes, type ReactNode } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./toolbar.css"

const toolbarLands = ["OFF", "ON"] as const
const toolbarCounts = ["2", "3", "4", "5"] as const
const toolbarPortStates = ["Enable", "Activated"] as const

type ToolbarLand = (typeof toolbarLands)[number]
type ToolbarCount = (typeof toolbarCounts)[number]
type ToolbarPortState = (typeof toolbarPortStates)[number]

interface ToolbarItem {
  icon?: ReactNode
  activatedIcon?: ReactNode
  label?: string
  状态?: ToolbarPortState
  onClick?: () => void
}

interface ToolBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  Land?: ToolbarLand
  个数?: ToolbarCount
  items?: ToolbarItem[]
  /** 当前选中项索引（0-based）。传入后组件变为受控模式 */
  selectedIndex?: number
  /** 非受控模式的初始选中项索引（0-based） */
  defaultSelectedIndex?: number
  /** 选中项变化回调，可通过 items[index] 获得具体项 */
  onSelectedIndexChange?: (index: number) => void
  /** @deprecated 请使用 onSelectedIndexChange */
  onActiveChange?: (index: number) => void
}

const DEFAULT_LABEL = "Action"
const DEFAULT_ACTIVE_INDEX: Record<`${ToolbarLand}-${ToolbarCount}`, number> = {
  "OFF-2": 1,
  "OFF-3": 2,
  "OFF-4": 1,
  "OFF-5": 1,
  "ON-2": 1,
  "ON-3": 2,
  "ON-4": 3,
  "ON-5": 4,
}

function clampActiveIndex(index: number, count: number) {
  if (count <= 0) return -1
  if (!Number.isFinite(index)) return 0
  return Math.max(0, Math.min(Math.trunc(index), count - 1))
}

function StarOutlineIcon() {
  return (
    <HMSymbolIcon
      name="star"
      size={24}
      style={{ fontVariationSettings: '"FILL" 0, "wght" 400, "GRAD" 0, "opsz" 24' }}
    />
  )
}

function StarFilledIcon() {
  return <HMSymbolIcon name="star_fill" size={24} />
}

function resolveItems(
  个数: ToolbarCount,
  items?: ToolbarItem[],
): ToolbarItem[] {
  const count = Number.parseInt(个数, 10)
  if (items?.length) {
    return items.slice(0, count).map((item) => ({
      label: DEFAULT_LABEL,
      ...item,
    }))
  }

  return Array.from({ length: count }, (): ToolbarItem => ({
    label: DEFAULT_LABEL,
  }))
}

function ToolBar({
  Land = "OFF",
  个数 = "2",
  items,
  selectedIndex,
  defaultSelectedIndex,
  onSelectedIndexChange,
  onActiveChange,
  className,
  ...props
}: ToolBarProps) {
  const resolvedItems = resolveItems(个数, items)
  const designDefaultSelectedIndex = DEFAULT_ACTIVE_INDEX[`${Land}-${个数}`]
  const [uncontrolledSelectedIndex, setUncontrolledSelectedIndex] = useState(() =>
    clampActiveIndex(
      defaultSelectedIndex ?? designDefaultSelectedIndex,
      resolvedItems.length,
    ),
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

  const handlePortClick = useCallback(
    (index: number, item: ToolbarItem) => {
      if (selectedIndex === undefined) {
        setUncontrolledSelectedIndex(index)
      }
      onSelectedIndexChange?.(index)
      onActiveChange?.(index)
      item.onClick?.()
    },
    [onActiveChange, onSelectedIndexChange, selectedIndex],
  )

  return (
    <div
      className={cn("hm-toolbar-phone", `hm-toolbar-phone--land-${Land}`, className)}
      data-selected-index={resolvedSelectedIndex}
      data-count={个数}
      data-land={Land}
      {...props}
    >
      <div className="hm-toolbar-phone__ports">
        {finalItems.map((item, index) => (
          <button
            key={`${item.label ?? DEFAULT_LABEL}-${index}`}
            className={cn(
              "hm-toolbar-phone__port",
              item.状态 === "Activated" && "hm-toolbar-phone__port--activated",
            )}
            onClick={() => handlePortClick(index, item)}
            type="button"
          >
            <span className="hm-toolbar-phone__icon">
              {item.状态 === "Activated"
                ? item.activatedIcon ?? <StarFilledIcon />
                : item.icon ?? <StarOutlineIcon />}
            </span>
            <span className="hm-toolbar-phone__label">{item.label ?? DEFAULT_LABEL}</span>
          </button>
        ))}
      </div>
      <div aria-hidden="true" className="hm-toolbar-phone__bottom-bar">
        <span className="hm-toolbar-phone__bottom-pill" />
      </div>
    </div>
  )
}

export { ToolBar, toolbarCounts, toolbarLands, toolbarPortStates }
export type { ToolBarProps, ToolbarCount, ToolbarItem, ToolbarLand, ToolbarPortState }
