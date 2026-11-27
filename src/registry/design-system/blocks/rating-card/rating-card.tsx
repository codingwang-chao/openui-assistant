import { forwardRef } from "react"
import type { HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"
import { RatingPhone } from "@/registry/design-system/components/Selection/RatingPhone"

import "./rating-card.css"

interface RatingCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 评分分数（如 4.5），对应 DSL 节点 22:12490 */
  评分?: number
  /** 评分人数，对应 DSL 节点 22:12493 */
  评分人数?: number
  /** 评分人数后缀文案，默认 "人评分" */
  人数后缀?: string
}

const RatingCard = forwardRef<HTMLDivElement, RatingCardProps>(
  function RatingCard(
    { 评分 = 4.5, 评分人数 = 1024, 人数后缀 = "人评分", className, ...props },
    ref
  ) {
    return (
      <div
        ref={ref}
        className={cn("pixso-rating-card", className)}
        {...props}
      >
        <span className="pixso-rating-card__score">{评分}</span>
        <div className="pixso-rating-card__right">
          <RatingPhone
            value={Math.floor(评分) as 1 | 2 | 3 | 4 | 5}
            readOnly
          />
          <span className="pixso-rating-card__count">
            {评分人数.toLocaleString()} {人数后缀}
          </span>
        </div>
      </div>
    )
  }
)

export { RatingCard }
export type { RatingCardProps }
