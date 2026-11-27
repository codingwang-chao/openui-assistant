import type { HTMLAttributes } from "react"
import { cn } from "@/registry/design-system/lib/utils"

import {
  dpLinearGradientVisualMap,
} from "./data-panel-linear-gradient.constants"
import type { DpLinearGradientSize } from "./data-panel-linear-gradient.constants"

import "@/registry/design-system/styles/harmony-heiti-fallback.css"
import "./data-panel-linear-gradient.css"

interface DataPanelLinearGradientProps
  extends HTMLAttributes<HTMLDivElement> {
  /** 尺寸 */
  尺寸?: DpLinearGradientSize
  /** 中心数值文本覆盖，设计稿真值默认为 75 */
  进度?: number | string
  /** 使用情况副标题文本覆盖，仅 Large 尺寸显示 */
  副标题?: string
}

function DataPanelLinearGradient({
  尺寸 = "Large",
  进度 = 75,
  副标题 = "Used 98GB / 128GB",
  className,
  ...props
}: DataPanelLinearGradientProps) {
  const visual = dpLinearGradientVisualMap[尺寸]
  const showValue = visual.value && visual.percent
  const showSubtitle = Boolean(visual.subtitle)
  const displayValue =
    typeof 进度 === "number" ? `${Math.round(进度)}` : (进度 ?? "75")
  const circleLeft = toNumber(visual.circle.left)
  const circleTop = toNumber(visual.circle.top)
  const circleWidth = toNumber(visual.circle.width)
  const circleHeight = toNumber(visual.circle.height)

  return (
    <div
      className={cn(
        "hm-dp-linear-gradient",
        `hm-dp-linear-gradient--${尺寸.toLowerCase()}`,
        className,
      )}
      style={{
        width: visual.frame.width,
        height: visual.frame.height,
      }}
      {...props}
    >
      <div className="hm-dp-linear-gradient__circle" style={visual.circle}>
        {visual.layers.map((layer, index) => (
          layer.innerStyle ? (
            <div
              aria-hidden="true"
              className="hm-dp-linear-gradient__layer"
              key={`${layer.src}-${index}`}
              style={layer.style}
            >
              <div
                className="hm-dp-linear-gradient__layer-asset"
                style={{
                  ...layer.innerStyle,
                  backgroundImage: `url(${layer.src})`,
                }}
              />
            </div>
          ) : (
            <img
              alt=""
              aria-hidden="true"
              className="hm-dp-linear-gradient__layer hm-dp-linear-gradient__layer-image"
              key={`${layer.src}-${index}`}
              src={layer.src}
              style={layer.style}
            />
          )
        ))}
      </div>

      {showValue ? (
        <div
          className="hm-dp-linear-gradient__content"
          style={{
            gap: visual.contentGap ?? 0,
            left: circleLeft + circleWidth / 2,
            top: circleTop + circleHeight / 2,
            width: circleWidth,
          }}
        >
          <div className="hm-dp-linear-gradient__value-row">
            <p className="hm-dp-linear-gradient__value" style={{ ...visual.value?.style, position: "relative" }}>
              {displayValue}
              <span
                className="hm-dp-linear-gradient__percent"
                style={visual.percent?.style}
              >
                %
              </span>
            </p>
          </div>

          {showSubtitle ? (
            <p className="hm-dp-linear-gradient__subtitle" style={visual.subtitle?.style}>
              {副标题}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function toNumber(value: string | number | undefined) {
  if (typeof value === "number") {
    return value
  }

  if (typeof value === "string") {
    return Number.parseFloat(value) || 0
  }

  return 0
}

export { DataPanelLinearGradient }
export type { DataPanelLinearGradientProps }
