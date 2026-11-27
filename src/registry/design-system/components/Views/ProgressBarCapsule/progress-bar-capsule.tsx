import type { CSSProperties, HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./progress-bar-capsule.css"

/** State values extracted from Pixso DSL — maps to 状态 variant */
const progressBarCapsuleStates = ["Enabled", "Hover", "Pressed", "Focus", "Disabled"] as const
type ProgressBarCapsuleState = (typeof progressBarCapsuleStates)[number]

export interface ProgressBarCapsuleProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * 组件状态 — maps to Pixso DSL 状态 variant.
   * "Enabled" | "Hover" | "Pressed" | "Focus" | "Disabled"
   * @default "Enabled"
   */
  状态?: ProgressBarCapsuleState
  /**
   * 进度百分比 (0-100).
   * Controls the fill bar width and the percentage text displayed.
   * @default 27
   */
  value?: number
}

function ProgressBarCapsule({
  状态 = "Enabled",
  value = 27,
  className,
  style,
  ...props
}: ProgressBarCapsuleProps) {
  // Clamp value between 0 and 100
  const clampedValue = Math.max(0, Math.min(100, value))

  return (
    <div
      className={cn("hm-progress-bar-capsule", className)}
      data-状态={状态}
      style={
        {
          ...style,
          "--hm-progress-capsule-fill-width": `${clampedValue}%`,
        } as CSSProperties
      }
      {...props}
    >
      {/* Inner track — clips the fill bar to capsule border-radius */}
      <div className="hm-progress-bar-capsule__track">
        {/* Progress fill bar (Rectangle 2 from DSL) */}
        <div
          className="hm-progress-bar-capsule__fill"
          style={{ width: `${clampedValue}%` }}
        />
      </div>

      {/* Percentage text (🔤Text from DSL) */}
      <span className="hm-progress-bar-capsule__text">
        {clampedValue}%
      </span>
    </div>
  )
}

export { ProgressBarCapsule, progressBarCapsuleStates }
export type { ProgressBarCapsuleState }
