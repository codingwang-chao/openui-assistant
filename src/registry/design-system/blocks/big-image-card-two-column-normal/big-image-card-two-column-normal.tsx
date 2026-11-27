import { forwardRef } from "react"
import type { HTMLAttributes } from "react"

import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./big-image-card-two-column-normal.css"

interface BigImageCardTwoColumnNormalProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 卡片封面图 URL，对应 DSL 节点 22:12424 */
  图片?: string
  /** 分类标签文案，对应 DSL 节点 22:12428 */
  分类标签?: string
  /** 标题文案，对应 DSL 节点 22:12426，最多两行截断 */
  标题?: string
}

const BigImageCardTwoColumnNormal = forwardRef<
  HTMLDivElement,
  BigImageCardTwoColumnNormalProps
>(function BigImageCardTwoColumnNormal(
  {
    图片,
    分类标签 = "指南",
    标题 = "深圳周末「出逃」计划：私藏后花园指南",
    className,
    ...props
  },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "pixso-big-image-card-two-column-normal",
        c2dClass("BigImageCardTwoColumnNormal", {
          图片: 图片 ?? "",
          分类标签,
          标题,
        }),
        className,
      )}
      {...props}
    >
      {/* Background image — DSL 22:12424, 160×213 */}
      {图片 && (
        <img
          className="pixso-big-image-card-two-column-normal__image"
          src={图片}
          alt={标题}
          loading="lazy"
        />
      )}

      {/* Gradient overlay — DSL 22:12425, 160×106, top=107 */}
      <div className="pixso-big-image-card-two-column-normal__gradient" />

      {/* Category label — DSL 22:12428, fontSize 10 Medium */}
      {分类标签 && (
        <span className="pixso-big-image-card-two-column-normal__category">
          {分类标签}
        </span>
      )}

      {/* Title — DSL 22:12426, fontSize 16 Bold, max 2 lines */}
      <h3 className="pixso-big-image-card-two-column-normal__title">{标题}</h3>
    </div>
  )
})

export { BigImageCardTwoColumnNormal }
export type { BigImageCardTwoColumnNormalProps }
