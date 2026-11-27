/* eslint-disable react-refresh/only-export-components */
import type { CSSProperties, HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./Divider.css"

/** Divider 尺寸变体 */
const hmDividerSizes = ["0.5", "1", "8"] as const
type HmDividerSize = (typeof hmDividerSizes)[number]
const hmDividerOrientations = ["horizontal", "vertical"] as const
type HmDividerOrientation = (typeof hmDividerOrientations)[number]
const hmDividerVariants = ["solid", "dashed"] as const
type HmDividerVariant = (typeof hmDividerVariants)[number]

interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  /** 分割线尺寸：0.5 = 发丝线, 1 = 1px 实线, 8 = 粗块 */
  尺寸?: HmDividerSize
  /** 分割线方向：horizontal = 横线, vertical = 竖线 */
  方向?: HmDividerOrientation
  /** 分割线样式：solid = 实线, dashed = 虚线 */
  样式?: HmDividerVariant
  /** 覆盖分割线颜色，支持 CSS var 或任意 CSS color */
  颜色?: string
}

function Divider({
  尺寸 = "0.5",
  方向 = "horizontal",
  样式 = "solid",
  颜色,
  className,
  style,
  ...props
}: DividerProps) {
  const dividerStyle = {
    ...style,
    ...(颜色 ? { "--hm-divider-color": 颜色 } : null),
  } as CSSProperties

  return (
    <div
      className={cn(
        "hm-divider",
        `hm-divider--${方向}`,
        `hm-divider--${尺寸}`,
        `hm-divider--${样式}`,
        className,
      )}
      style={dividerStyle}
      {...props}
    />
  )
}

export { Divider, hmDividerOrientations, hmDividerSizes, hmDividerVariants }
export type { DividerProps, HmDividerOrientation, HmDividerSize, HmDividerVariant }
