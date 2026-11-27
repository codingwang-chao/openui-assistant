import type { CSSProperties, HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./DataPanelLoading.css"

interface DataPanelLoadingProps extends HTMLAttributes<HTMLDivElement> {
  /** 尺寸变体：Small (88×88), Medium (136×136), Large (288×288) */
  尺寸?: "Small" | "Medium" | "Large"
  /** 进度百分比 0-100，控制蓝色弧线长度 */
  进度?: number
  /** 版本号文本，仅在 尺寸="Large" 时显示 */
  版本?: string
}

/** 各尺寸的 SVG 参数 */
const SIZE_CONFIG = {
  Small: {
    container: 88,
    trackR: 35,
    strokeWidth: 14,
  },
  Medium: {
    container: 136,
    trackR: 55,
    strokeWidth: 18,
  },
  Large: {
    container: 288,
    trackR: 114,
    strokeWidth: 24,
  },
} as const

function DataPanelLoading({
  尺寸 = "Large",
  进度 = 50,
  版本 = "5.0.0",
  className,
  style,
  ...props
}: DataPanelLoadingProps) {
  const cfg = SIZE_CONFIG[尺寸]
  const circumference = 2 * Math.PI * cfg.trackR
  const clampedProgress = Math.max(0, Math.min(100, 进度))
  // SVG circle stroke 默认从 3 点钟起始；rotate(-90) 转到 12 点钟
  const dashOffset = circumference * (1 - clampedProgress / 100)
  const half = cfg.container / 2

  return (
    <div
      className={cn("hm-datapanel-loading", `hm-datapanel-loading--${尺寸}`, className)}
      style={
        {
          "--dl-circumference": `${circumference}px`,
          "--dl-dashoffset": `${dashOffset}px`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <svg
        viewBox={`0 0 ${cfg.container} ${cfg.container}`}
        width={cfg.container}
        height={cfg.container}
      >
        <defs>
          <linearGradient
            id="hm-datapanel-loading-gradient"
            x1="0%"
            y1="50%"
            x2="50%"
            y2="0%"
          >
            <stop offset="0%" stopColor="rgba(37, 79, 247, 1)" />
            <stop offset="20%" stopColor="rgba(37, 79, 247, 0.85)" />
            <stop offset="60%" stopColor="rgba(134, 193, 255, 0.15)" />
            <stop offset="100%" stopColor="rgba(134, 193, 255, 0)" />
          </linearGradient>
        </defs>

        {/* Gray track ring */}
        <circle
          className="hm-datapanel-loading__track"
          cx={half}
          cy={half}
          r={cfg.trackR}
          strokeWidth={cfg.strokeWidth}
        />

        {/* Blue progress arc */}
        <circle
          className="hm-datapanel-loading__progress"
          cx={half}
          cy={half}
          r={cfg.trackR}
          strokeWidth={cfg.strokeWidth}
          stroke="url(#hm-datapanel-loading-gradient)"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${half} ${half})`}
        />
      </svg>

      {/* Center content: Medium shows percentage */}
      {尺寸 === "Medium" && (
        <div className="hm-datapanel-loading__center">
          <span className="hm-datapanel-loading__value">
            <span className="hm-datapanel-loading__num">{clampedProgress}</span>
            <span className="hm-datapanel-loading__suffix">%</span>
          </span>
        </div>
      )}

      {/* Center content: Large shows logo + version */}
      {尺寸 === "Large" && (
        <div className="hm-datapanel-loading__center">
          <span className="hm-datapanel-loading__logo">HarmonyOS</span>
          <span className="hm-datapanel-loading__version">{版本}</span>
        </div>
      )}
    </div>
  )
}

export { DataPanelLoading }
export type { DataPanelLoadingProps }
