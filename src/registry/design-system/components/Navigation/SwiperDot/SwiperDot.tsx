import { useState, useCallback } from "react"
import type { HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import {
  type SwiperDotCount,
  type SwiperDotType,
  swiperDotCounts,
  swiperDotTypes,
} from "./swiper-dot.constants"
import "./swiper-dot.css"

interface SwiperDotProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** DSL 变体属性 "Multi Dot"：OFF / ON / 带symbol */
  "Multi Dot"?: SwiperDotType
  /** 圆点组数（2–6），OFF / 带symbol 生效 */
  组数?: SwiperDotCount
  /** 当前高亮圆点索引（0-based）。传入后组件变为受控模式，内部点击不再自更新 */
  活跃索引?: number
  /** 用户点击某个圆点时回调，供外层切换轮播页 */
  onIndexChange?: (index: number) => void
}

/**
 * ON 模式下固定 7 个圆点，尺寸按距离对称分布：
 * small / medium / large / active / large / medium / small
 */
const ON_INDICATORS = [
  "small",
  "medium",
  "large",
  "active",
  "large",
  "medium",
  "small",
] as const

type IndicatorSize = "small" | "medium" | "large" | "active"

function clampIndex(index: number, max: number) {
  return Math.max(0, Math.min(index, Math.max(max - 1, 0)))
}

function getIndicatorSizeForOnType(index: number, activeIndex: number): IndicatorSize {
  if (index === activeIndex) return "active"
  const distance = Math.abs(index - activeIndex)
  if (distance === 1) return "large"
  if (distance === 2) return "medium"
  return "small"
}

function buildIndicators(
  type: SwiperDotType,
  count: SwiperDotCount,
  activeIndex: number,
): IndicatorSize[] {
  if (type === "ON") {
    return Array.from({ length: ON_INDICATORS.length }, (_, i) =>
      getIndicatorSizeForOnType(i, activeIndex),
    )
  }

  // OFF / 带symbol — count 个圆点，仅 active 尺寸不同
  return Array.from({ length: count }, (_, i) =>
    i === activeIndex ? ("active" as const) : ("large" as const),
  )
}

function SwiperDot({
  "Multi Dot": 类型 = "OFF",
  组数 = 5,
  活跃索引,
  onIndexChange,
  className,
  ...props
}: SwiperDotProps) {
  const dotCount = 类型 === "ON" ? ON_INDICATORS.length : 组数
  const defaultActive =
    类型 === "ON" ? Math.floor(ON_INDICATORS.length / 2) : Math.floor(组数 / 2)

  // 受控 / 非受控：传入 活跃索引 时外部驱动，否则内部自管理
  const isControlled = 活跃索引 !== undefined
  const [internalIndex, setInternalIndex] = useState(defaultActive)
  const active = clampIndex(isControlled ? 活跃索引 : internalIndex, dotCount)

  const handleClick = useCallback(
    (index: number) => {
      if (!isControlled) {
        setInternalIndex(index)
      }
      onIndexChange?.(index)
    },
    [isControlled, onIndexChange],
  )

  const indicators = buildIndicators(类型, 组数, active)

  return (
    <div
      className={cn("swiper-dot", className)}
      data-type={类型}
      data-count={dotCount}
      data-active-index={active}
      role="tablist"
      {...props}
    >
      <div className="swiper-dot__dots">
        {indicators.map((size, i) => (
          <button
            key={`${类型}-${i}`}
            type="button"
            className={cn(
              "swiper-dot__indicator-btn",
              "swiper-dot__indicator",
              `swiper-dot__indicator--${size}`,
            )}
            aria-label={`第 ${i + 1} 页`}
            aria-current={i === active ? "true" : undefined}
            onClick={() => handleClick(i)}
          />
        ))}
      </div>

      {类型 === "带symbol" ? (
        <span className="swiper-dot__symbol">󰘗</span>
      ) : null}
    </div>
  )
}

export { SwiperDot, swiperDotTypes, swiperDotCounts }
export type { SwiperDotProps, SwiperDotType, SwiperDotCount }
