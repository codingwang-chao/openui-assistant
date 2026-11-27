import { Divider } from "@/registry/design-system/components/Views/Divider"
import { cn } from "@/registry/design-system/lib/utils"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"

import "./ranking-list.css"

/* ─── Types ─── */

export interface MainChart03Item {
  /** 排名序号 */
  排名?: number
  /** 封面图 URL */
  封面图?: string
  /** 标题 */
  标题?: string
  /** 演员 / 副标题 */
  演员?: string
  /** 年份 · 类型元信息 */
  年份类型?: string
}

export interface MainChart03Props {
  items?: MainChart03Item[]
  className?: string
}

/* ─── Sub-component: Follow Icon ─── */

function FollowIcon() {
  return (
    <span className="ranking-list__follow-icon" aria-hidden="true">
      {"󰀵"}
    </span>
  )
}

/* ─── Sub-component: Single Chart Row ─── */

function ChartRow03({
  排名,
  封面图,
  标题,
  演员,
  年份类型,
  className,
}: MainChart03Item & { className?: string }) {
  return (
    <div className={cn("ranking-list__row group", className)}>
      {/* Divider line */}
      <Divider 尺寸="0.5" 颜色="var(--mc03-divider)" className="ranking-list__divider" aria-hidden="true" />

      {/* Card content */}
      <div className="ranking-list__content">
        {/* 排名 */}
        <span className={cn("ranking-list__rank", 排名 !== undefined && 排名 <= 3 && "ranking-list__rank--top3")}>{排名}</span>

        {/* 封面图 */}
        <div className="ranking-list__poster">
          {封面图 ? (
            <img alt={标题 ?? ""} className="ranking-list__poster-img" src={封面图} />
          ) : (
            <div className="ranking-list__poster-placeholder" />
          )}
        </div>

        {/* 文本区域 */}
        <div className="ranking-list__text">
          <span className="ranking-list__title">{标题}</span>
          {演员 && <span className="ranking-list__actors">{演员}</span>}
          {年份类型 && <span className="ranking-list__meta">{年份类型}</span>}
        </div>

        {/* 追 按钮 */}
        <span className="ranking-list__btn-follow">
          <FollowIcon />
        </span>
      </div>
    </div>
  )
}

/* ─── Main Component ─── */

export function MainChart03({ items = [], className }: MainChart03Props) {
  if (!items.length) {
    return (
      <ListContainer className={cn("ranking-list", className)}>
        <div className="pixso-list-item ranking-list__empty">暂无数据</div>
      </ListContainer>
    )
  }

  return (
    <ListContainer className={cn("ranking-list", className)}>
      {items.map((item, index) => (
        <ChartRow03 className="pixso-list-item" key={index} {...item} />
      ))}
    </ListContainer>
  )
}

export default MainChart03
