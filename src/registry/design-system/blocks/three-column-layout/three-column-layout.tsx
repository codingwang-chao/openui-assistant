import { forwardRef } from "react"
import type { HTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"

import "./three-column-layout.css"

/** 单张卡片数据 */
interface ThreeColumnCardData {
  /** 卡片封面图 URL */
  图片?: string
  /** 标题文案，单行截断 */
  标题?: string
  /** 来源平台名称 */
  来源?: string
  /** 来源头像 URL（12×12 圆形） */
  来源头像?: string
  /** 作者名 */
  作者?: string
  /** 点赞数 */
  点赞数?: string
  /** 是否为视频内容（显示右上角播放标识） */
  是否视频?: boolean
}

interface ThreeColumnLayoutProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 区块标题，使用 Font/Subtitle_L/Medium */
  标题?: string
  /** 来源平台名称（显示在标题旁） */
  来源名称?: string
  /** 来源平台图标 URL（16×16） */
  来源图标?: string
  /** 卡片数据列表（固定 3 张） */
  卡片列表?: ThreeColumnCardData[]
  /** 点击"查看全部"回调 */
  on查看全部?: () => void
}

const ThreeColumnLayout = forwardRef<
  HTMLDivElement,
  ThreeColumnLayoutProps
>(function ThreeColumnLayout(
  {
    标题,
    来源名称,
    来源图标,
    卡片列表 = [],
    on查看全部,
    className,
    ...props
  },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn("three-column-layout", className)}
      {...props}
    >
      {/* Header — poi标题 (328×56, padding 0 16px) */}
      <div className="three-column-layout__header">
        <div className="three-column-layout__header-left">
          {标题 && <h2 className="three-column-layout__title">{标题}</h2>}
        </div>
        <button
          className="three-column-layout__header-right"
          type="button"
          onClick={on查看全部}
        >
          {来源图标 && (
            <img
              className="three-column-layout__source-icon"
              src={来源图标}
              alt={来源名称 ?? ""}
            />
          )}
          <span className="three-column-layout__view-all">查看全部</span>
          <span className="three-column-layout__arrow">
            {/* Pixso: Public/ic_public_arrow_right (4:4082), fill rgba(0,0,0,0.2) */}
            <HMSymbolIcon name="chevron_right" size={24} />
          </span>
        </button>
      </div>

      {/* 3列卡片行 — 3×132px + 8px×2 gap */}
      <ListContainer className="three-column-layout__cards">
        {卡片列表.map((card, index) => (
          <ThreeColumnCard className="pixso-list-item" key={index} {...card} />
        ))}
      </ListContainer>
    </div>
  )
})

/** 单张卡片组件 */
function ThreeColumnCard({
  图片,
  标题,
  来源,
  来源头像,
  作者,
  点赞数,
  是否视频,
  className,
}: ThreeColumnCardData & { className?: string }) {
  return (
    <div className={cn("three-column-layout__card", className)}>
      {/* 封面图 132×132，四角圆角 12px */}
      {图片 && (
        <div style={{ position: "relative" }}>
          <img
            className="three-column-layout__card-image"
            src={图片}
            alt={标题 ?? ""}
            loading="lazy"
          />
          {/* 视频标识 — 右上角 20×20，半透明黑底 */}
          {是否视频 && (
            <div className="three-column-layout__card-video-badge">
              <HMSymbolIcon name="play_fill" size={10} />
            </div>
          )}
        </div>
      )}

      {/* 卡片内容区 — padding: 4px 8px 0 */}
      <div className="three-column-layout__card-body">
        {/* 标题 — Font/Body_M/Medium: 14px, 单行截断 */}
        {标题 && (
          <p className="three-column-layout__card-title">{标题}</p>
        )}

        {/* 来源行 — 头像 + 作者 + 点赞 */}
        <div className="three-column-layout__card-source">
          <div className="three-column-layout__card-source-left">
            {来源头像 && (
              <img
                className="three-column-layout__card-avatar"
                src={来源头像}
                alt={来源 ?? ""}
              />
            )}
            {作者 && (
              <span className="three-column-layout__card-author">{作者}</span>
            )}
          </div>
          <div className="three-column-layout__card-likes">
            {/* 心形图标 10×10 — Pixso: heart (5:14111) */}
            <span className="three-column-layout__card-heart">
              <HMSymbolIcon name="heart" size={10} />
            </span>
            {点赞数 && (
              <span className="three-column-layout__card-like-count">
                {点赞数}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export { ThreeColumnLayout }
export type { ThreeColumnLayoutProps, ThreeColumnCardData }
