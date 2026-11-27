import { useId } from "react"
import type { HTMLAttributes, SVGProps } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./progress-bar-loading.css"

const progressBarLoadingSizes = ["24", "32", "40", "72"] as const
export type ProgressBarLoadingSize = (typeof progressBarLoadingSizes)[number]

export { progressBarLoadingSizes }

/** 各尺寸的描边宽度（换算到 24px viewBox 坐标系） */
const GLYPH_PARAMS: Record<ProgressBarLoadingSize, { strokeWidth: number }> = {
  "24": { strokeWidth: 2 },
  "32": { strokeWidth: 1.875 },
  "40": { strokeWidth: 1.8 },
  "72": { strokeWidth: 1.333 },
}

interface ProgressBarLoadingProps extends HTMLAttributes<HTMLDivElement> {
  /** 尺寸变体：24 | 32 | 40 | 72 */
  尺寸?: ProgressBarLoadingSize
}

/**
 * ProgressBarLoading — 环形加载指示器
 *
 * 从 Pixso 节点 5318:20130 1:1 还原。
 * 全部尺寸使用环形弧线拖尾动效。
 */
function ProgressBarLoading({
  尺寸 = "40",
  className,
  ...props
}: ProgressBarLoadingProps) {
  const params = GLYPH_PARAMS[尺寸]

  return (
    <div
      className={cn(
        "hm-progress-bar-loading",
        `hm-progress-bar-loading--${尺寸}`,
        className
      )}
      role="progressbar"
      aria-label="加载中"
      {...props}
    >
      <LoadingGlyph
        size={Number(尺寸)}
        strokeWidth={params.strokeWidth}
        className="hm-progress-bar-loading__spinner"
      />
    </div>
  )
}

/* ===== LoadingGlyph：环形弧线拖尾 ===== */

function LoadingGlyph({
  size,
  strokeWidth,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { size: number; strokeWidth: number }) {
  const gradientId = `hm-progress-bar-loading-gradient-${useId().replace(/:/g, "")}`
  const radius = 8.75
  const circumference = 2 * Math.PI * radius

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="19" y1="5" x2="5" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="55%" stopColor="currentColor" stopOpacity="0.65" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle
        cx="12"
        cy="12"
        r={radius}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="hm-progress-bar-loading__track"
      />
      <g className="hm-progress-bar-loading__rotor">
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference * 0.76} ${circumference}`}
          strokeLinecap="round"
          className="hm-progress-bar-loading__arc"
        />
      </g>
    </svg>
  )
}

export { ProgressBarLoading }
export type { ProgressBarLoadingProps }
