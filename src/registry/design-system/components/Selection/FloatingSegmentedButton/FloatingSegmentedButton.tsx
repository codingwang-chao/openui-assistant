import type { ComponentPropsWithoutRef, ReactNode } from "react"
import { useState } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import {
  type FloatingSegmentedButtonItem状态,
  type FloatingSegmentedButton组数,
  type FloatingSegmentedButton通透度,
} from "./floating-segmented-button.constants"
import "./floating-segmented-button.css"

export interface FloatingSegmentedButtonItem {
  label?: string
  icon?: ReactNode
  状态?: FloatingSegmentedButtonItem状态
  Icon?: boolean
  Text?: boolean
}

export interface FloatingSegmentedButtonProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  组数?: FloatingSegmentedButton组数
  通透度?: FloatingSegmentedButton通透度
  状态?: FloatingSegmentedButtonItem状态
  Text?: boolean
  Icon?: boolean
  items?: FloatingSegmentedButtonItem[]
  selectedIndex?: number
  defaultSelectedIndex?: number
  onSelectedIndexChange?: (index: number) => void
}

const HIGHLIGHT_GLYPH = "segmented_button_highlight"

export function FloatingSegmentedButton({
  组数 = 3,
  通透度 = "标准",
  状态 = "activated",
  Text = true,
  Icon = true,
  items,
  selectedIndex,
  defaultSelectedIndex = 1,
  onSelectedIndexChange,
  className,
  ...props
}: FloatingSegmentedButtonProps) {
  const count = 组数
  const resolvedItems = resolveItems(items, count)
  const [uncontrolledSelectedIndex, setUncontrolledSelectedIndex] = useState(() =>
    clampIndex(defaultSelectedIndex, resolvedItems.length),
  )

  const activeIndex = clampIndex(
    selectedIndex ?? uncontrolledSelectedIndex,
    resolvedItems.length,
  )

  const handleSelect = (index: number) => {
    if (selectedIndex === undefined) {
      setUncontrolledSelectedIndex(index)
    }

    onSelectedIndexChange?.(index)
  }

  return (
    <div
      className={cn(
        "hm-floating-segmented-button",
        "hm-material-style-layer-floating-thin-effect-2",
        className,
      )}
      data-count={String(count)}
      data-transparency={通透度}
      data-item-state={状态}
      {...props}
    >
      <div className="hm-material-style-layer hm-material-style-layer-floating-thin-fill-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thin-fill-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thin-effect-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thin-effect-3" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thin-effect-4" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thin-effect-5" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thin-effect-6" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thin-effect-7" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thin-effect-8" />
      <div
        className="hm-floating-segmented-button__rail"
        role="tablist"
        style={{
          gridTemplateColumns: `repeat(${resolvedItems.length}, minmax(0, 1fr))`,
        }}
      >
        {resolvedItems.map((item, index) => {
          const itemState = item.状态 ?? (index === activeIndex ? 状态 : "Enable")
          const selected = itemState !== "Enable"
          const showIcon = item.Icon ?? Icon
          const showText = item.Text ?? Text
          const label = item.label ?? "Tabs"

          return (
            <button
              key={`${label}-${index}`}
              type="button"
              role="tab"
              aria-selected={selected}
              className="hm-floating-segmented-button__item"
              data-selected={selected ? "true" : "false"}
              data-state={itemState}
              data-icon={showIcon ? "true" : "false"}
              data-text={showText ? "true" : "false"}
              onClick={() => handleSelect(index)}
            >
              {showIcon ? (
                <span
                  className="hm-floating-segmented-button__icon"
                  aria-hidden="true"
                >
                  {item.icon ?? <HMSymbolIcon name={HIGHLIGHT_GLYPH} size={24} />}
                </span>
              ) : null}
              {showText ? (
                <span className="hm-floating-segmented-button__label">
                  {label}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function resolveItems(
  items: FloatingSegmentedButtonItem[] | undefined,
  count: FloatingSegmentedButton组数,
): FloatingSegmentedButtonItem[] {
  if (items?.length) {
    return items.slice(0, count)
  }

  return Array.from({ length: count }, (): FloatingSegmentedButtonItem => ({
    label: "Tabs",
  }))
}

function clampIndex(index: number, length: number) {
  if (length <= 0) {
    return 0
  }

  return Math.min(Math.max(index, 0), length - 1)
}
