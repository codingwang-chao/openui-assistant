import type { HTMLAttributes } from "react"

import { Badge } from "@/registry/design-system/components/Views/Badge"
import { Divider } from "@/registry/design-system/components/Views/Divider"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./music-searching-result-list.css"

export interface MusicSearchingResultListItem {
  id?: string
  歌名?: string
  歌手?: string
  副标题?: string
  VIP标签?: string
  音效标签?: string
}

export interface MusicSearchingResultListProps extends HTMLAttributes<HTMLElement> {
  结果列表?: MusicSearchingResultListItem[]
  on结果点击?: (item: MusicSearchingResultListItem) => void
}

/** Pixso item-id=122:59244 设计稿中的默认歌曲列表 */
const DEFAULT_RESULTS: MusicSearchingResultListItem[] = [
  { id: "secret-1", 歌名: "不能说的秘密", 歌手: "周杰伦", 副标题: "不能说的秘密", VIP标签: "VIP", 音效标签: "空间音频" },
  { id: "mojito-1", 歌名: "Mojito（莫吉托）", 歌手: "周杰伦", 副标题: "Mojito", VIP标签: "VIP", 音效标签: "空间音频" },
  { id: "fireworks-1", 歌名: "错过的烟火", 歌手: "周杰伦", 副标题: "最伟大的作品", VIP标签: "VIP", 音效标签: "空间音频" },
  { id: "cry-1", 歌名: "说好不哭", 歌手: "周杰伦", 副标题: "说好不哭", VIP标签: "VIP", 音效标签: "空间音频" },
  { id: "class-1", 歌名: "等你下课", 歌手: "周杰伦", 副标题: "等你下课", VIP标签: "VIP", 音效标签: "空间音频" },
  { id: "secret-2", 歌名: "不能说的秘密", 歌手: "周杰伦", 副标题: "不能说的秘密", VIP标签: "VIP", 音效标签: "空间音频" },
  { id: "mojito-2", 歌名: "Mojito（莫吉托）", 歌手: "周杰伦", 副标题: "Mojito", VIP标签: "VIP", 音效标签: "空间音频" },
  { id: "fireworks-2", 歌名: "错过的烟火", 歌手: "周杰伦", 副标题: "最伟大的作品", VIP标签: "VIP", 音效标签: "空间音频" },
  { id: "cry-2", 歌名: "说好不哭", 歌手: "周杰伦", 副标题: "说好不哭", VIP标签: "VIP", 音效标签: "空间音频" },
  { id: "class-2", 歌名: "等你下课", 歌手: "周杰伦", 副标题: "等你下课", VIP标签: "VIP", 音效标签: "空间音频" },
]

function MusicSearchingResultList({
  结果列表 = DEFAULT_RESULTS,
  on结果点击,
  className,
  ...props
}: MusicSearchingResultListProps) {
  return (
    <section
      aria-label="Music Searching Result List"
      className={cn("music-searching-result-list", className)}
      {...props}
    >
      <div className="music-searching-result-list__clip">
        <ListContainer className="music-searching-result-list__rows" role="list">
          {结果列表.map((item, index) => (
            <button
              className="pixso-list-item music-searching-result-list__row"
              key={item.id ?? `${item.歌名}-${index}`}
              onClick={() => on结果点击?.(item)}
              role="listitem"
              type="button"
            >
              <span className="music-searching-result-list__song-name">
                {item.歌名 ?? "不能说的秘密"}
              </span>
              <span className="music-searching-result-list__meta">
                {item.VIP标签 ? (
                  <Badge 类型="Longest text" className="music-searching-result-list__vip">
                    {item.VIP标签}
                  </Badge>
                ) : null}
                {item.音效标签 ? (
                  <Badge 类型="Longest text" className="music-searching-result-list__spatial">
                    {item.音效标签}
                  </Badge>
                ) : null}
                <span className="music-searching-result-list__artist">
                  {item.歌手 ?? "周杰伦"}
                </span>
                {item.副标题 ? (
                  <span className="music-searching-result-list__subtitle">
                    - {item.副标题}
                  </span>
                ) : null}
              </span>
              <span className="music-searching-result-list__actions" aria-hidden="true">
                <HMSymbolIcon
                  className="music-searching-result-list__favorite"
                  name="heart"
                  size={20}
                />
                <HMSymbolIcon
                  className="music-searching-result-list__more"
                  name="dot_grid_1x2"
                  size={20}
                />
              </span>
              <Divider 尺寸="0.5" className="music-searching-result-list__divider" aria-hidden="true" />
            </button>
          ))}
        </ListContainer>
      </div>
    </section>
  )
}

export { MusicSearchingResultList }
export default MusicSearchingResultList
