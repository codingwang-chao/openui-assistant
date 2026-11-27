import type { HTMLAttributes } from "react"

import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import { CellSignalIcon } from "./icons/CellSignalIcon"
import type { CellType } from "./icons/CellSignalIcon"
import { DualCardIcon } from "./icons/DualCardIcon"
import { SingleCardIcon } from "./icons/SingleCardIcon"
import { WifiIcon } from "./icons/WifiIcon"

import "./status-bar.css"

const colorModes = ["Light", "Dark"] as const
type ColorMode = (typeof colorModes)[number]

const cellSignalTypes = ["1", "2", "3"] as const

interface StatusBarProps extends HTMLAttributes<HTMLDivElement> {
  "Color Mode"?: ColorMode
  /** cell 信号类型 */
  类型?: CellType
  /** dual card 5G 开关 */
  dualCard5G?: boolean
  /** wifi Flux 开关 */
  Flux?: boolean
  /** single card 5G 开关 */
  singleCard5G?: boolean
}

function StatusBar({
  "Color Mode": colorMode = "Light",
  类型 = "1",
  dualCard5G = false,
  Flux = false,
  singleCard5G = false,
  className,
  ...props
}: StatusBarProps) {
  const isDark = colorMode === "Dark"

  return (
    <div
      className={cn(
        "hm-status-bar",
        isDark ? "hm-status-bar--dark" : "hm-status-bar--light",
        c2dClass("StatusBar", { "Color Mode": colorMode }),
        className,
      )}
      data-color-mode={colorMode}
      {...props}
    >
      <span className="hm-status-bar__time">08:08</span>
      <div className="hm-status-bar__icons">
        <WifiIcon
          Flux={Flux}
          className="hm-status-bar__icon hm-status-bar__icon--wifi"
        />
        <SingleCardIcon
          G={singleCard5G ? "ON" : "OFF"}
          className="hm-status-bar__icon hm-status-bar__icon--single-card"
        />
        <DualCardIcon
          G={dualCard5G ? "ON" : "OFF"}
          className="hm-status-bar__icon hm-status-bar__icon--dual-card"
        />
        <CellSignalIcon
          类型={类型}
          className="hm-status-bar__icon hm-status-bar__icon--cell"
        />
      </div>
    </div>
  )
}

export { StatusBar, colorModes, cellSignalTypes }
export type { StatusBarProps, ColorMode, CellType }
