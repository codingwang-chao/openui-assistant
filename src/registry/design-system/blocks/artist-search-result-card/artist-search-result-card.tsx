import type { HTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { Badge } from "@/registry/design-system/components/Views/Badge"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import album1Asset from "./assets/album1.png"
const album1 = (album1Asset as unknown as { src: string }).src
import album2Asset from "./assets/album2.png"
const album2 = (album2Asset as unknown as { src: string }).src
import album3Asset from "./assets/album3.png"
const album3 = (album3Asset as unknown as { src: string }).src
import album4Asset from "./assets/album4.png"
const album4 = (album4Asset as unknown as { src: string }).src
import avatar1Asset from "./assets/avatar1.png"
const avatar1 = (avatar1Asset as unknown as { src: string }).src
import avatar2Asset from "./assets/avatar2.png"
const avatar2 = (avatar2Asset as unknown as { src: string }).src
import "./artist-search-result-card.css"

export interface ArtistSearchResultCardAlbum {
  id?: string
  图片?: string
  类型标签?: string
  播放量?: string
  标题?: string
}

export interface ArtistSearchResultCardArtist {
  头像?: string
  名称?: string
  前缀?: string
  歌曲数?: string
  专辑数?: string
}

export interface ArtistSearchResultCardProps extends HTMLAttributes<HTMLElement> {
  左侧头像?: string
  右侧头像?: string
  左侧艺人?: ArtistSearchResultCardArtist
  右侧艺人?: ArtistSearchResultCardArtist
  作品列表?: ArtistSearchResultCardAlbum[]
  on作品点击?: (item: ArtistSearchResultCardAlbum, index: number) => void
}

const DEFAULT_ALBUMS: ArtistSearchResultCardAlbum[] = [
  { id: "apt-left", 图片: album1, 类型标签: "歌单", 播放量: "234万", 标题: "不要睡了起来嗨 APT.APT." },
  { id: "album", 图片: album2, 类型标签: "专辑", 播放量: "234万", 标题: "ROSE《rosie》" },
  { id: "single", 图片: album3, 类型标签: "歌单", 播放量: "234万", 标题: "KPOP嗨起来的洗脑节奏" },
  { id: "apt-right", 图片: album4, 类型标签: "歌单", 播放量: "234万", 标题: "不要睡了起来嗨 APT...." },
]

const FALLBACK_ALBUM_IMAGES = [album1, album2, album3, album4]
const DEFAULT_LEFT_ARTIST: ArtistSearchResultCardArtist = {
  头像: avatar1,
  名称: "ROSÉ",
  前缀: "歌手：",
  歌曲数: "491",
  专辑数: "37",
}
const DEFAULT_RIGHT_ARTIST: ArtistSearchResultCardArtist = {
  头像: avatar2,
  名称: "Bruno Mars",
  歌曲数: "491",
  专辑数: "37",
}

function ArtistSearchResultCard({
  左侧头像,
  右侧头像,
  左侧艺人,
  右侧艺人,
  作品列表 = DEFAULT_ALBUMS,
  on作品点击,
  className,
  ...props
}: ArtistSearchResultCardProps) {
  const leftArtist = { ...DEFAULT_LEFT_ARTIST, ...左侧艺人 }
  const rightArtist = { ...DEFAULT_RIGHT_ARTIST, ...右侧艺人 }
  const leftAvatar = 左侧头像 ?? leftArtist.头像 ?? avatar1
  const rightAvatar = 右侧头像 ?? rightArtist.头像 ?? avatar2

  return (
    <section
      aria-label="Artist Search Result Card"
      className={cn("artist-search-result-card", className)}
      data-block="artist-search-result-card"
      {...props}
    >
      <div className="artist-search-result-card__eyebrow">搜索结果歌手卡</div>

      <img className="artist-search-result-card__avatar artist-search-result-card__avatar--left" src={leftAvatar} alt="" />
      <div className="artist-search-result-card__artist artist-search-result-card__artist--left">
        <div className="artist-search-result-card__artist-name">
          {leftArtist.前缀 ? <span>{leftArtist.前缀}</span> : null}
          <span>{leftArtist.名称}</span>
        </div>
        <div className="artist-search-result-card__artist-meta">
          歌曲: {leftArtist.歌曲数} | 专辑: {leftArtist.专辑数}
        </div>
      </div>

      <img className="artist-search-result-card__avatar artist-search-result-card__avatar--right" src={rightAvatar} alt="" />
      <div className="artist-search-result-card__artist artist-search-result-card__artist--right">
        <div className="artist-search-result-card__artist-name">
          {rightArtist.前缀 ? <span>{rightArtist.前缀}</span> : null}
          <span>{rightArtist.名称}</span>
        </div>
        <div className="artist-search-result-card__artist-meta">
          歌曲: {rightArtist.歌曲数} | 专辑: {rightArtist.专辑数}
        </div>
      </div>

      <ListContainer className="artist-search-result-card__albums" role="list">
        {作品列表.map((item, index) => (
          <div
            className="pixso-list-item artist-search-result-card__album-item"
            key={item.id ?? `${item.类型标签}-${index}`}
            role="listitem"
          >
            <button
              className="artist-search-result-card__album"
              onClick={() => on作品点击?.(item, index)}
              type="button"
            >
              <img className="artist-search-result-card__album-image" src={item.图片 ?? FALLBACK_ALBUM_IMAGES[index % FALLBACK_ALBUM_IMAGES.length]} alt="" />
              {item.类型标签 ? (
                <Badge 类型="Longest text" className="artist-search-result-card__type-badge">
                  {item.类型标签}
                </Badge>
              ) : null}
              {item.播放量 ? (
                <span className="artist-search-result-card__play-count">
                  <span className="artist-search-result-card__play-icon" aria-hidden="true">
                    <HMSymbolIcon name="play_fill" size={12} />
                  </span>
                  <span>{item.播放量}</span>
                </span>
              ) : null}
            </button>
            {item.标题 ? <div className="artist-search-result-card__album-title">{item.标题}</div> : null}
          </div>
        ))}
      </ListContainer>
    </section>
  )
}

export { ArtistSearchResultCard }
export default ArtistSearchResultCard
