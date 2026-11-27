import type { CSSProperties, HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import {
  dpProgressCircleRadiusMap,
  dpProgressCircleShadowBlurLarge,
  dpProgressCircleSizeMap,
  dpProgressCircleStrokeMap,
  dpProgressCircleValueFontSizeMap,
  dpProgressCircleValueLineHeightMap,
} from "./data-panel-progress-circle.constants"
import type { DpProgressCircleSize } from "./data-panel-progress-circle.constants"

import "./data-panel-progress-circle.css"

interface DataPanelProgressCircleProps
  extends HTMLAttributes<HTMLDivElement> {
  /** 尺寸 */
  尺寸?: DpProgressCircleSize
  /** 进度百分比 (0-100) */
  进度?: number
  /** 版本号（仅 Large 尺寸显示） */
  版本?: string
}

function DataPanelProgressCircle({
  尺寸 = "Large",
  进度 = 30,
  版本 = "1.0.0",
  className,
  ...props
}: DataPanelProgressCircleProps) {
  const size = dpProgressCircleSizeMap[尺寸]
  const radius = dpProgressCircleRadiusMap[尺寸]
  const stroke = dpProgressCircleStrokeMap[尺寸]
  const circumference = 2 * Math.PI * radius
  const progressOffset = circumference * (1 - Math.min(Math.max(进度, 0), 100) / 100)

  const valueFontSize = dpProgressCircleValueFontSizeMap[尺寸]
  const valueLineHeight = dpProgressCircleValueLineHeightMap[尺寸]

  const showValue = 尺寸 !== "Small"
  const showVersion = 尺寸 === "Large"

  return (
    <div
      className={cn("hm-dp-progress-circle", `hm-dp-progress-circle--${尺寸}`, className)}
      {...props}
    >
      <svg
        className="hm-dp-progress-circle__svg"
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id={`dp-progress-grad-${尺寸}`}
            x1="0%"
            y1="100%"
            x2="100%"
            y2="0%"
            gradientUnits="objectBoundingBox"
          >
            <stop offset="0%" stopColor="#254FF7" />
            <stop offset="100%" stopColor="#86C1FF" />
          </linearGradient>
        </defs>

        {/* Shadow arc (Large only) — blurred glow behind the progress arc */}
        {尺寸 === "Large" && (
          <circle
            className="hm-dp-progress-circle__shadow"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            stroke={`url(#dp-progress-grad-${尺寸})`}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={progressOffset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={
              {
                "--dp-shadow-blur": `${dpProgressCircleShadowBlurLarge}px`,
              } as CSSProperties
            }
          />
        )}

        {/* Track circle (gray background) */}
        <circle
          className="hm-dp-progress-circle__track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
        />

        {/* Progress arc (blue gradient) */}
        <circle
          className="hm-dp-progress-circle__fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          stroke={`url(#dp-progress-grad-${尺寸})`}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={progressOffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>

      {/* Center text overlay */}
      {showValue && (
        <div
          className="hm-dp-progress-circle__content"
        >
          <div className="hm-dp-progress-circle__value-row">
            <span className="hm-dp-progress-circle__num" style={
              {
                "--dp-value-font-size": `${valueFontSize}px`,
                "--dp-value-line-height": `${valueLineHeight}px`,
              } as CSSProperties
            }>{进度}</span>
            <span className="hm-dp-progress-circle__percent">%</span>
          </div>
          {showVersion && (
            <span className="hm-dp-progress-circle__version">{版本}</span>
          )}
        </div>
      )}
    </div>
  )
}

export { DataPanelProgressCircle }
export type { DataPanelProgressCircleProps }
