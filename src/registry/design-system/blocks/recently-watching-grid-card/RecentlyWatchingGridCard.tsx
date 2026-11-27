import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { GridContainer } from "@/registry/design-system/container-components/GridContainer"
import { cn } from "@/registry/design-system/lib/utils"
import "./recently-watching-grid-card.css"

/* ── Types ─── */

export interface GridCardItem {
  /** 封面图 URL（可选，缺省显示透明占位） */
  image?: string
  /** 副标题文本（如"第三集"） */
  subtitle: string
  /** 徽标文本（如"8.5"、"更新至34集"、"32集全"），可选 */
  badgeText?: string
}

export interface RecentlyWatchingGridCardProps {
  /** 区块标题 */
  title?: string
  /** "更多"链接文字 */
  moreText?: string
  /** 卡片列表数据（最多 6 条，按 2 列排列） */
  items?: GridCardItem[]
  /** 点击"更多"回调 */
  onMoreClick?: () => void
  /** 自定义类名 */
  className?: string
}

/* ─── Icons ─── */

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <HMSymbolIcon className={className} name="chevron_right" size={24} />
  )
}

/* ─── Sub-component: 单个宫格项 ─── */

function GridItem({ item, className }: { item: GridCardItem; className?: string }) {
  return (
    <div className={cn("rwgc__item", className)}>
      {/* 封面容器 */}
      <div className="rwgc__cover">
        {item.image && (
          <div
            className="rwgc__cover-image"
            style={{ backgroundImage: `url(${item.image})` }}
          />
        )}
        {/* 底部渐变遮罩 */}
        <div className="rwgc__cover-gradient" />
        {/* 底部播放进度 */}
        <div className="rwgc__cover-progress" />
        <div className="rwgc__cover-progress-active" />
        {/* 徽标（右下角） */}
        {item.badgeText && (
          <div className="rwgc__badge">
            <span className="rwgc__badge-text">{item.badgeText}</span>
          </div>
        )}
      </div>
      {/* 副标题 */}
      <p className="rwgc__subtitle">{item.subtitle}</p>
    </div>
  )
}

/* ─── Main Component ── */

/**
 * 最近在看 - 宫格式列表 Block
 *
 * 深色卡片 + 2×3 宫格视频列表，每项含封面图、徽标、标题与副标题。
 * Pixso 来源: `https://pixso.cn/app/design/f3YuUJ1DHBrZxJcUHOJeYg?item-id=53:56323`
 */
export function RecentlyWatchingGridCard({
  title = "最近在看",
  moreText = "更多",
  items = [],
  onMoreClick,
  className,
}: RecentlyWatchingGridCardProps) {
  return (
    <div className={cn("rwgc", className)}>
      {/* 内层卡片容器 */}
      <div className="rwgc__card">
        {/* 头部：标题 + 更多 */}
        <div className="rwgc__header">
          <h3 className="rwgc__header-title">{title}</h3>
          <button
            className="rwgc__header-more"
            onClick={onMoreClick}
            type="button"
            aria-label={moreText}
          >
            <span className="rwgc__header-more-text">{moreText}</span>
            <ChevronRightIcon className="rwgc__header-more-icon" />
          </button>
        </div>
        {/* 宫格列表 */}
        <GridContainer className="rwgc__grid">
          {items.map((item, i) => (
            <GridItem className="pixso-grid-item" key={i} item={item} />
          ))}
        </GridContainer>
      </div>
    </div>
  )
}
