import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { Divider } from "@/registry/design-system/components/Views/Divider"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"

import "./playlist-section-card.css"

export interface PlaylistItem {
  coverImage?: string
  coverColor?: string
  title: string
  trackCount: string
}

export interface PlaylistSectionCardProps {
  selfCount?: number
  favCount?: number
  items?: PlaylistItem[]
}

/* ─── Icon helpers ─── */

function ChevronRightIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={className} name="chevron_right" size={20} />
}

function PlayButtonIcon() {
  return <HMSymbolIcon name="play_fill" size={20} style={{ color: "rgb(255,255,255)" }} />
}

function PlusIcon() {
  return <HMSymbolIcon name="plus" size={20} />
}

function MoreVerticalIcon() {
  return <HMSymbolIcon name="more" size={20} />
}

/** 完整歌单区域：标题栏 + 歌单条目列表 + 查看更多按钮 */
function PlaylistSectionCard({
  selfCount = 12,
  favCount = 3,
  items = [],
}: PlaylistSectionCardProps) {
  return (
    <div className="mine-zhibanji__playlist-section">
      <div className="mine-zhibanji__playlist-header">
        <div className="mine-zhibanji__playlist-header-text">
          <span className="mine-zhibanji__playlist-header-title">自建歌单</span>
          <span className="mine-zhibanji__playlist-header-count">{selfCount}</span>
          <Divider
            方向="vertical"
            尺寸="1"
            颜色="var(--harmony-comp-divider, rgba(0, 0, 0, 0.06))"
            className="mine-zhibanji__playlist-header-divider"
            aria-hidden="true"
          />
          <span className="mine-zhibanji__playlist-header-title mine-zhibanji__playlist-header-title--fav">
            收藏歌单
          </span>
          <span className="mine-zhibanji__playlist-header-count mine-zhibanji__playlist-header-count--fav">
            {favCount}
          </span>
        </div>
        <ListContainer className="mine-zhibanji__playlist-header-actions">
          <button className="pixso-list-item mine-zhibanji__playlist-header-action" aria-label="添加">
            <PlusIcon />
          </button>
          <button className="pixso-list-item mine-zhibanji__playlist-header-action" aria-label="更多">
            <MoreVerticalIcon />
          </button>
        </ListContainer>
      </div>
      <ListContainer className="mine-zhibanji__playlist-list">
        {items.map((item, i) => (
          <div key={i} className="pixso-list-item mine-zhibanji__playlist-item">
            <div
              className="mine-zhibanji__playlist-item-cover"
              style={
                item.coverImage
                  ? {
                      backgroundImage: `url(${item.coverImage})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : { backgroundColor: item.coverColor }
              }
            >
              <div className="mine-zhibanji__playlist-item-play">
                <PlayButtonIcon />
              </div>
            </div>
            <div className="mine-zhibanji__playlist-item-info">
              <span className="mine-zhibanji__playlist-item-title">{item.title}</span>
              <span className="mine-zhibanji__playlist-item-count">{item.trackCount}</span>
            </div>
            <ChevronRightIcon className="mine-zhibanji__playlist-item-arrow" />
            {i < items.length - 1 ? (
              <Divider
                尺寸="0.5"
                颜色="rgba(0, 0, 0, 0.06)"
                className="mine-zhibanji__playlist-item-divider"
                aria-hidden="true"
              />
            ) : null}
          </div>
        ))}
      </ListContainer>
      <button className="mine-zhibanji__playlist-more-btn">查看更多</button>
    </div>
  )
}

export { PlaylistSectionCard }
