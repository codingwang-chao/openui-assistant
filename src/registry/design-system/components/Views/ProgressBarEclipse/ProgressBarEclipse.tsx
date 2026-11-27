import type { HTMLAttributes, ReactNode } from "react"
import { cn } from "@/registry/design-system/lib/utils"
import "@/registry/design-system/styles/harmony-heiti-fallback.css"
import "./progress-bar-eclipse.css"

import appIconDefaultAsset from "@/registry/design-system/assets/image/360.png"
const appIconDefault = (appIconDefaultAsset as unknown as { src: string }).src

const progressBarEclipseIcons = ["OFF", "ON"] as const
type ProgressBarEclipseIcon = (typeof progressBarEclipseIcons)[number]

interface ProgressBarEclipseProps extends HTMLAttributes<HTMLDivElement> {
  withIcon?: ProgressBarEclipseIcon
  进度?: number
  图标?: ReactNode
}

/**
 * OFF: light bg + dark moon slides L→R (eclipse) + % text
 *
 * ON (Pixso 5338:61, 2 层):
 *   L1 图标    — app icon 32×32 居中
 *   L2 形状结合 — dark rounded rect rx=12  -  circular hole r=16,
 *                 hole slides L→R same as OFF moon
 */

function ProgressBarEclipse({
  withIcon = "OFF",
  进度: progress = 74,
  图标: customIcon,
  className,
  ...props
}: ProgressBarEclipseProps) {
  const pct = Math.max(0, Math.min(100, progress))
  const on = withIcon === "ON"
  // Hole is 32x32 (r=16), centered at (24,24), radius grows 0->16 with progress
  const holeR = 16 * (pct / 100)

  return (
    <div
      className={cn("pbe", on && "pbe--on", className)}
      role="progressbar"
      aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
      aria-label={`进度 ${pct}%`}
      {...props}
    >
      {on ? (
        <>
          {/* L1 (底): app icon */}
          <img className="pbe__appicon" src={appIconDefault} alt="" />
          {customIcon && <span className="pbe__appicon--custom">{customIcon}</span>}

          {/* L2 形状结合: dark rounded rect with circular hole */}
          <div
            className="pbe__boolean"
            style={{
              WebkitMaskImage: `radial-gradient(circle ${holeR}px at 24px 24px, transparent ${holeR}px, black ${holeR}px)`,
              maskImage: `radial-gradient(circle ${holeR}px at 24px 24px, transparent ${holeR}px, black ${holeR}px)`,
            } as React.CSSProperties}
          />
        </>
      ) : (
        <>
          <div className="pbe__sun" />
          <div className="pbe__moon-clip">
            <div className="pbe__moon" style={{ left: `${-48 + 48 * (pct / 100)}px` }} />
          </div>
          <span className="pbe__pct">{pct}%</span>
        </>
      )}
    </div>
  )
}

export { ProgressBarEclipse, progressBarEclipseIcons }
export type { ProgressBarEclipseProps, ProgressBarEclipseIcon }
