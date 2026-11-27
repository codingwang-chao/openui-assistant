import type { HTMLAttributes } from "react"

import { Badge } from "@/registry/design-system/components/Views/Badge"
import { Divider } from "@/registry/design-system/components/Views/Divider"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./music-search-completed-result-list.css"

export interface MusicSearchCompletedResultListItem {
  id?: string
  歌名?: string
  歌手专辑?: string
  VIP标签?: string
  类型标签?: string
  已下载?: boolean
  展开版本文案?: string
  展开?: boolean
}

export interface MusicSearchCompletedResultListProps extends HTMLAttributes<HTMLElement> {
  标题?: string
  显示播放全部?: boolean
  结果列表?: MusicSearchCompletedResultListItem[]
  on播放全部?: () => void
  on结果点击?: (item: MusicSearchCompletedResultListItem) => void
}

const DEFAULT_RESULTS: MusicSearchCompletedResultListItem[] = [
  {
    id: "apt-expanded",
    歌名: "APT",
    歌手专辑: "最伟大的作品 - 周杰伦",
    VIP标签: "VIP",
    类型标签: "原唱",
    已下载: true,
    展开版本文案: "更多版本 5",
    展开: true,
  },
  { id: "ddu-du", 歌名: "DDU-DU DDU-DU", 歌手专辑: "BLACKPINK - BLACKPINK IN Y...", VIP标签: "VIP", 类型标签: "原唱" },
  { id: "how-you-like-that", 歌名: "How You Like That", 歌手专辑: "BLACKPINK - THE ALBUM", VIP标签: "VIP", 类型标签: "原唱" },
  { id: "solo", 歌名: "SOLO", 歌手专辑: "JENNIE - SOLO", VIP标签: "VIP", 类型标签: "原唱" },
  { id: "shut-down", 歌名: "Shut Down", 歌手专辑: "BLACKPINK - BORN PINK", VIP标签: "VIP", 类型标签: "原唱" },
  { id: "tally", 歌名: "Tally", 歌手专辑: "BLACKPINK - BORN PINK", VIP标签: "VIP", 类型标签: "原唱" },
]

function MusicSearchCompletedResultList({
  标题 = "歌曲",
  显示播放全部 = true,
  结果列表 = DEFAULT_RESULTS,
  on播放全部,
  on结果点击,
  className,
  ...props
}: MusicSearchCompletedResultListProps) {
  return (
    <section
      aria-label="Music Search Completed Result List"
      className={cn("music-search-completed-result-list", className)}
      {...props}
    >
      {显示播放全部 ? (
        <header className="music-search-completed-result-list__header">
          <h2 className="music-search-completed-result-list__title">{标题}</h2>
          <button
            aria-label="播放全部"
            className="music-search-completed-result-list__play-all"
            onClick={on播放全部}
            type="button"
          >
            <HMSymbolIcon
              className="music-search-completed-result-list__play-symbol"
              name="play_fill"
              size={18}
            />
          </button>
        </header>
      ) : null}

      <ListContainer className="music-search-completed-result-list__rows" role="list">
        {结果列表.map((item, index) => (
          <CompletedResultRow
            className="pixso-list-item"
            item={item}
            key={item.id ?? `${item.歌名}-${index}`}
            onClick={() => on结果点击?.(item)}
          />
        ))}
      </ListContainer>
    </section>
  )
}

function CompletedResultRow({
  item,
  onClick,
  className,
}: {
  item: MusicSearchCompletedResultListItem
  onClick?: () => void
  className?: string
}) {
  const expanded = item.展开 === true

  return (
    <button
      className={cn(
        "music-search-completed-result-list__row",
        expanded && "music-search-completed-result-list__row--expanded",
        className,
      )}
      onClick={onClick}
      role="listitem"
      type="button"
    >
      <span className="music-search-completed-result-list__copy">
        <span className="music-search-completed-result-list__song">{item.歌名}</span>
        <span className="music-search-completed-result-list__meta">
          {item.已下载 ? (
            <span className="music-search-completed-result-list__downloaded" aria-hidden="true">
              <span className="music-search-completed-result-list__downloaded-symbol">
                <HMSymbolIcon
                  className="music-search-completed-result-list__downloaded-checkmark"
                  name="checkmark"
                  size={16}
                />
              </span>
            </span>
          ) : null}
          {item.VIP标签 ? (
            <Badge 类型="Longest text" className="music-search-completed-result-list__vip">
              {item.VIP标签}
            </Badge>
          ) : null}
          {item.类型标签 ? (
            <Badge 类型="Longest text" className="music-search-completed-result-list__source">
              {item.类型标签}
            </Badge>
          ) : null}
          <span className="music-search-completed-result-list__artist-album">
            {item.歌手专辑}
          </span>
        </span>
        {expanded && item.展开版本文案 ? (
          <span className="music-search-completed-result-list__versions">
            {item.展开版本文案}
            <HMSymbolIcon
              className="music-search-completed-result-list__versions-icon"
              name="chevron_down"
              size={16}
            />
          </span>
        ) : null}
      </span>
      <span className="music-search-completed-result-list__actions" aria-hidden="true">
        <HMSymbolIcon name="plus_list" size={20} />
        <HMSymbolIcon name="dot_grid_1x2" size={20} />
      </span>
      <Divider 尺寸="0.5" className="music-search-completed-result-list__divider" aria-hidden="true" />
    </button>
  )
}

export { MusicSearchCompletedResultList }
export default MusicSearchCompletedResultList
