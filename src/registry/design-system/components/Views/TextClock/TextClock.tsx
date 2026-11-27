import type { HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import type { TextClockType } from "./text-clock.constants"
import "./text-clock.css"

interface TextClockProps extends HTMLAttributes<HTMLDivElement> {
  /** 时钟类型变体，对应 Pixso DSL 类型= 属性 */
  类型?: TextClockType
  /** 时间文本，仅在 类型="Number" 时显示 */
  时间?: string
  /** 日期文本 */
  日期?: string
}

function TextClock({
  类型 = "Number",
  时间 = "17:00",
  日期 = "Monday, March 13th, 2023",
  className,
  ...props
}: TextClockProps) {
  const isNumber = 类型 === "Number"
  const isCenterSimplify = 类型 === "Center with simplify date"

  return (
    <div
      className={cn(
        "hm-text-clock",
        isNumber && "hm-text-clock--number",
        isCenterSimplify && "hm-text-clock--center-simplify",
        !isNumber && !isCenterSimplify && "hm-text-clock--center",
        className,
      )}
      {...props}
    >
      {isNumber && <p className="hm-text-clock__time">{时间}</p>}
      <p className="hm-text-clock__date">{日期}</p>
    </div>
  )
}

export { TextClock }
export type { TextClockProps }
