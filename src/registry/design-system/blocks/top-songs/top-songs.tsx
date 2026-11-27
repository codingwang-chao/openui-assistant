import type { HTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { Badge } from "@/registry/design-system/components/Views/Badge"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./top-songs.css"

export type TopSongsTrend = "hot" | "up" | "new"

export interface TopSongsItem {
  排名: number
  歌名: string
  标签?: TopSongsTrend
}

export interface TopSongsProps extends HTMLAttributes<HTMLElement> {
  标题?: string
  歌曲列表?: TopSongsItem[]
  on播放点击?: () => void
}

const trendLabelMap: Record<TopSongsTrend, string> = {
  hot: "热",
  up: "升",
  new: "新",
}

const trendClassMap: Record<TopSongsTrend, string> = {
  hot: "top-songs__tag--hot",
  up: "top-songs__tag--up",
  new: "top-songs__tag--new",
}

function PlayGlyph() {
  return <HMSymbolIcon name="play_fill" size={12} className="top-songs__play-glyph" />
}

function TopSongsRow({
  排名,
  歌名,
  标签,
  className,
}: TopSongsItem & { className?: string }) {
  const isTop = 排名 <= 3

  return (
    <li className={cn("top-songs__row", className)}>
      <span className={cn("top-songs__rank", isTop && "top-songs__rank--top")}>
        {排名}
      </span>
      <span className="top-songs__name" title={歌名}>
        {歌名}
      </span>
      {标签 ? (
        <Badge 类型="Text" className={cn("top-songs__tag", trendClassMap[标签])}>
          {trendLabelMap[标签]}
        </Badge>
      ) : null}
    </li>
  )
}

export function TopSongs({
  标题 = "新歌榜",
  歌曲列表 = [],
  on播放点击,
  className,
  ...props
}: TopSongsProps) {
  return (
    <section className={cn("top-songs", className)} {...props}>
      <header className="top-songs__header">
        <h2 className="top-songs__title">{标题}</h2>
        <button
          aria-label={`${标题} 播放`}
          className="top-songs__play"
          onClick={on播放点击}
          type="button"
        >
          <PlayGlyph />
        </button>
      </header>

      <ListContainer as="ol" className="top-songs__list">
        {歌曲列表.map((item) => (
          <TopSongsRow
            className="pixso-list-item"
            key={`${item.排名}-${item.歌名}`}
            {...item}
          />
        ))}
      </ListContainer>
    </section>
  )
}

export default TopSongs
