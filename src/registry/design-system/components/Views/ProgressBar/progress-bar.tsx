import type { CSSProperties, HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./progress-bar.css"

interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** 进度百分比 (0-100) */
  进度?: number
  /** 是否显示缓存层 */
  Cache?: boolean
  /** 缓存百分比 (0-100)，仅在 Cache=true 时生效 */
  Cache进度?: number
}

function ProgressBar({
  进度 = 43,
  Cache = false,
  Cache进度 = 58,
  className,
  ...props
}: ProgressBarProps) {
  return (
    <div
      className={cn("hm-progress-bar", className)}
      style={
        {
          "--progress-bar-progress": `${进度}%`,
          "--progress-bar-cache": `${Cache ? Cache进度 : 0}%`,
        } as CSSProperties
      }
      {...props}
    >
      <div className="hm-progress-bar__track">
        {Cache && <div className="hm-progress-bar__cache" />}
        <div className="hm-progress-bar__fill" />
      </div>
    </div>
  )
}

export { ProgressBar }
export type { ProgressBarProps }
