import type { HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import lightPngAsset from "@/registry/design-system/assets/image/light.png"
const lightPng = (lightPngAsset as unknown as { src: string }).src

import {
  type FloatingSwiperDotPhoneOpacity,
  type FloatingSwiperDotPhoneSize,
  type FloatingSwiperDotPhoneState,
  floatingSwiperDotPhoneOpacities,
  floatingSwiperDotPhoneSizes,
  floatingSwiperDotPhoneStates,
} from "./floating-swiper-dot-phone.constants"
import "./floating-swiper-dot-phone.css"

const floatingSwiperDotPhoneTypes = ["OFF", "ON", "带symbol"] as const
const floatingSwiperDotPhoneCounts = [2, 3, 4, 5, 6] as const

/**
 * Standard-tier material `Light/Blur/FLOATING_THIN` layer classes rendered as child elements.
 * Each layer carries its own `mix-blend-mode`, which native CSS cannot stack on a single element.
 * `floating-thin-effect-2` is the only layer with `backdrop-filter`; it is applied to the glass
 * surface element itself instead of a child to avoid stacking-context issues.
 */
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

type FloatingSwiperDotPhoneType = (typeof floatingSwiperDotPhoneTypes)[number]
type FloatingSwiperDotPhoneCount = (typeof floatingSwiperDotPhoneCounts)[number]

/** Pixso "尺寸" → CSS indicator class suffix */
function mapSizeToIndicatorClass(
  尺寸: FloatingSwiperDotPhoneSize,
): "active" | "large" | "medium" | "small" {
  switch (尺寸) {
    case "XL":
      return "active"
    case "Large":
      return "large"
    case "Medium":
      return "medium"
    case "Small":
      return "small"
  }
}

interface FloatingSwiperDotPhoneProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  类型?: FloatingSwiperDotPhoneType
  组数?: FloatingSwiperDotPhoneCount
  /** 通透度：标准 / 强 / 降档 / 弱。保留以兼容旧调用，取值被忽略，材质固定为标准档 Light/Blur/FLOATING_THIN */
  通透度?: FloatingSwiperDotPhoneOpacity
  /** 指示器状态：Active（活跃）/ Defaults（默认）/ Indicator（指示器）。设置后覆盖所有圆点的颜色，配合 data-state CSS */
  状态?: FloatingSwiperDotPhoneState
  /** 指示器尺寸：XL / Large / Medium / Small。设置后覆盖所有圆点的几何尺寸 */
  尺寸?: FloatingSwiperDotPhoneSize
  /** 当前高亮圆点索引（0-based），与页面轮播页同步 */
  活跃索引?: number
  /** 用户点击某个圆点时回调，供外层切换轮播页 */
  onIndexChange?: (index: number) => void
}

const onIndicators = [
  "small",
  "medium",
  "large",
  "active",
  "large",
  "medium",
  "small",
] as const

function clampIndex(index: number, max: number) {
  return Math.max(0, Math.min(index, Math.max(max - 1, 0)))
}

function getIndicatorSizeForOnType(index: number, activeIndex: number) {
  if (index === activeIndex) return "active" as const
  const distance = Math.abs(index - activeIndex)
  if (distance === 1) return "large" as const
  if (distance === 2) return "medium" as const
  return "small" as const
}

function getIndicators(
  类型: FloatingSwiperDotPhoneType,
  组数: FloatingSwiperDotPhoneCount,
  活跃索引?: number,
  状态?: FloatingSwiperDotPhoneState,
  尺寸?: FloatingSwiperDotPhoneSize,
) {
  if (类型 === "ON") {
    const count = onIndicators.length
    const active = clampIndex(活跃索引 ?? 3, count)
    return Array.from({ length: count }, (_, index) => {
      const naturalSize = getIndicatorSizeForOnType(index, active)
      return applyOverrides(naturalSize, 状态, 尺寸)
    })
  }

  const active = clampIndex(活跃索引 ?? Math.floor(组数 / 2), 组数)
  return Array.from({ length: 组数 }, (_, index) => {
    const naturalSize =
      index === active ? ("active" as const) : ("large" as const)
    return applyOverrides(naturalSize, 状态, 尺寸)
  })
}

function applyOverrides(
  naturalSize: ReturnType<typeof getIndicatorSizeForOnType>,
  状态?: FloatingSwiperDotPhoneState,
  尺寸?: FloatingSwiperDotPhoneSize,
) {
  // 尺寸优先：覆盖所有圆点的几何尺寸
  if (尺寸 != null) return mapSizeToIndicatorClass(尺寸)
  // 状态覆盖：控制圆点的颜色（配合 data-state CSS）
  return applyStateOverride(naturalSize, 状态)
}

function applyStateOverride(
  naturalSize: ReturnType<typeof getIndicatorSizeForOnType>,
  状态?: FloatingSwiperDotPhoneState,
) {
  if (状态 == null) return naturalSize
  switch (状态) {
    case "Active":
      return "active" as const
    case "Defaults":
      return "large" as const
    case "Indicator":
      // 移除 active 高亮，回退为 large 默认圆点
      return naturalSize === "active" ? ("large" as const) : naturalSize
  }
}

function FloatingSwiperDotPhone({
  类型 = "OFF",
  组数 = 5,
  通透度 = "标准",
  状态,
  尺寸,
  活跃索引,
  onIndexChange,
  className,
  ...props
}: FloatingSwiperDotPhoneProps) {
  const indicators = getIndicators(
    类型,
    类型 === "带symbol" ? (Math.max(组数 - 1, 1) as FloatingSwiperDotPhoneCount) : 组数,
    活跃索引,
    状态,
    尺寸,
  )
  const dotCount = 类型 === "ON" ? 7 : 类型 === "带symbol" ? Math.max(组数 - 1, 1) : 组数
  const active =
    活跃索引 !== undefined
      ? clampIndex(活跃索引, dotCount)
      : 类型 === "ON"
        ? 3
        : Math.floor(组数 / 2)

  return (
    <div
      className={cn("floating-swiper-dot-phone", className)}
      data-type={类型}
      data-count={dotCount}
      data-active-index={active}
      data-opacity={通透度}
      data-state={状态}
      data-size={尺寸}
      role={onIndexChange ? "tablist" : undefined}
      {...props}
    >
      <div className="floating-swiper-dot-phone__surface hm-material-style-layer-floating-thin-effect-2">
        {standardMaterialLayerClassNames.map((layerClassName) => (
          <div
            className={cn("hm-material-style-layer", layerClassName)}
            key={layerClassName}
          />
        ))}
        <div className="floating-swiper-dot-phone__content">
          {类型 === "带symbol" ? (
            <img className="floating-swiper-dot-phone__symbol" src={lightPng} alt="" />
          ) : null}
          <div className="floating-swiper-dot-phone__dots">
            {indicators.map((size, i) => {
              const indicatorClass = cn(
                "floating-swiper-dot-phone__indicator",
                `floating-swiper-dot-phone__indicator--${size}`,
              )

              if (!onIndexChange) {
                return <span key={`${类型}-${i}`} className={indicatorClass} />
              }

              return (
                <button
                  key={`${类型}-${i}`}
                  type="button"
                  className={cn(
                    "floating-swiper-dot-phone__indicator-btn",
                    indicatorClass,
                  )}
                  aria-label={`第 ${i + 1} 页`}
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => onIndexChange(i)}
                />
              )
            })}
          </div>

        </div>
      </div>
    </div>
  )
}

export {
  FloatingSwiperDotPhone,
  floatingSwiperDotPhoneCounts,
  floatingSwiperDotPhoneOpacities,
  floatingSwiperDotPhoneSizes,
  floatingSwiperDotPhoneStates,
  floatingSwiperDotPhoneTypes,
}
export type {
  FloatingSwiperDotPhoneCount,
  FloatingSwiperDotPhoneOpacity,
  FloatingSwiperDotPhoneProps,
  FloatingSwiperDotPhoneSize,
  FloatingSwiperDotPhoneState,
  FloatingSwiperDotPhoneType,
}
