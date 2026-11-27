import { forwardRef } from "react"
import type { HTMLAttributes } from "react"

import { BigImageCardTwoColumnNormal } from "@/registry/design-system/blocks/big-image-card-two-column-normal"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./two-column-layout.css"

/** 单张卡片数据 */
interface TwoColumnCardData {
  /** 卡片封面图 URL */
  图片?: string
  /** 分类标签文案 */
  分类标签?: string
  /** 标题文案 */
  标题?: string
}

interface TwoColumnLayoutProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 区块标题，使用 Font/Subtitle_L/Medium */
  标题?: string
  /** 卡片数据列表（建议 2 张） */
  卡片列表?: TwoColumnCardData[]
}

const TwoColumnLayout = forwardRef<HTMLDivElement, TwoColumnLayoutProps>(
  function TwoColumnLayout(
    { 标题, 卡片列表 = [], className, ...props },
    ref
  ) {
    return (
      <div
        ref={ref}
        className={cn("two-column-layout", className)}
        {...props}
      >
        {/* 区块标题 — Font/Subtitle_L/Medium，颜色 Light/font_primary */}
        {标题 && <h2 className="two-column-layout__title">{标题}</h2>}

        {/* 双列卡片容器 — 间距 8px */}
        <ListContainer className="two-column-layout__cards">
          {卡片列表.map((card, index) => (
            <BigImageCardTwoColumnNormal className="pixso-list-item"
              key={index}
              图片={card.图片}
              分类标签={card.分类标签}
              标题={card.标题}
            />
          ))}
        </ListContainer>
      </div>
    )
  }
)

export { TwoColumnLayout }
export type { TwoColumnLayoutProps, TwoColumnCardData }
