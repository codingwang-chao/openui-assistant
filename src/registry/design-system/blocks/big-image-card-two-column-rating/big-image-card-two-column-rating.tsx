import { forwardRef } from "react"
import type { HTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./big-image-card-two-column-rating.css"

interface BigImageCardTwoColumnRatingProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 卡片封面图 URL，对应 DSL 节点 29:12254 */
  图片?: string
  /** 标题文案，对应 DSL 节点 29:12259，最多两行 */
  标题?: string
  /** 评分数字，对应 DSL 节点 29:12261 */
  评分?: string
  /** 距离文案，对应 DSL 节点 29:12266 */
  距离?: string
  /** 卡片背景色，对应 DSL 渐变遮罩 29:12286 */
  卡片背景色?: string
}

const BigImageCardTwoColumnRating = forwardRef<
  HTMLDivElement,
  BigImageCardTwoColumnRatingProps
>(function BigImageCardTwoColumnRating(
  {
    图片,
    标题 = "鹏瑞莱佛士酒店·云景Yun Jing",
    评分 = "4.5",
    距离 = "距我 10.2 公里",
    卡片背景色 = "#59422d",
    className,
    style,
    ...props
  },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "pixso-big-image-card-two-column-rating",
        c2dClass("BigImageCardTwoColumnRating", {
          图片: 图片 ?? "",
          标题,
          评分,
          距离,
          卡片背景色,
        }),
        className,
      )}
      style={{
        ...style,
        ...(卡片背景色 !== "#59422d"
          ? {
              backgroundColor: 卡片背景色,
            }
          : {}),
      }}
      {...props}
    >
      {/* Background image — DSL 29:12254, 146×156 */}
      {图片 && (
        <img
          className="pixso-big-image-card-two-column-rating__image"
          src={图片}
          alt={标题}
          loading="lazy"
        />
      )}
      {!图片 && (
        <div className="pixso-big-image-card-two-column-rating__placeholder" />
      )}

      {/* Gradient overlay — DSL 29:12286, 146×84, from y=116 */}
      <div
        className="pixso-big-image-card-two-column-rating__gradient"
        style={
          卡片背景色 !== "#59422d"
            ? {
                background: `linear-gradient(to bottom, ${卡片背景色}00 0%, ${卡片背景色} 100%)`,
              }
            : undefined
        }
      />

      {/* Title — DSL 29:12259, 12px Bold white 90%, max 2 lines */}
      <h3 className="pixso-big-image-card-two-column-rating__title">{标题}</h3>

      {/* Rating + distance row — DSL y≈174 */}
      <div className="pixso-big-image-card-two-column-rating__meta">
        {/* Star icon — DSL 29:12262, 10×10 */}
        <span className="pixso-big-image-card-two-column-rating__star">
          <HMSymbolIcon name="star_fill" size={10} style={{ color: "#F9A01E" }} />
        </span>

        {/* Rating score — DSL 29:12261, 10px Semibold, #F9A01E */}
        <span className="pixso-big-image-card-two-column-rating__rating">{评分}</span>

        {/* Distance — DSL 29:12266, 10px Regular, white 60% */}
        <span className="pixso-big-image-card-two-column-rating__distance">
          ·{距离}
        </span>
      </div>
    </div>
  )
})

export { BigImageCardTwoColumnRating }
export type { BigImageCardTwoColumnRatingProps }
