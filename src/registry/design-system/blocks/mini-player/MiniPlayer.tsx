import type { ReactNode } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./mini-player.css"

const materialLayerClassNames = [
  "hm-material-style-layer-floating-thin-fill-1",
  "hm-material-style-layer-floating-thin-fill-2",
  "hm-material-style-layer-floating-thin-effect-1",
  "hm-material-style-layer-floating-thin-effect-3",
  "hm-material-style-layer-floating-thin-effect-4",
  "hm-material-style-layer-floating-thin-effect-5",
  "hm-material-style-layer-floating-thin-effect-6",
  "hm-material-style-layer-floating-thin-effect-7",
  "hm-material-style-layer-floating-thin-effect-8",
] as const

/* ─── Shared Icons ─── */

function PlayFillIcon() {
  return <HMSymbolIcon name="play_fill" size={24} />
}

function SkipNextIcon() {
  return <HMSymbolIcon name="forward_end_fill" size={24} />
}

function PlaylistIcon() {
  return <HMSymbolIcon name="music_note_list" size={24} />
}

/* ─── Ranking-variant icon (HM Symbol font) ─── */

/** HM Symbol 播放图标 — 音乐品牌色 rgba(255,25,73,1) */
function RankingPlayIcon() {
  return (
    <span className="mini-player__ranking-play-icon" aria-hidden="true">
      {"󰟠"}
    </span>
  )
}

/** HM Symbol 菜单图标 — 音乐品牌色 rgba(255,25,73,1) */
function RankingMenuIcon() {
  return (
    <span className="mini-player__ranking-menu-icon" aria-hidden="true">
      {"󰂬"}
    </span>
  )
}

/* ─── Types ─── */

export const miniPlayerVariants = ["player", "ranking"] as const
export type MiniPlayerVariant = (typeof miniPlayerVariants)[number]

export const miniPlayerSizes = ["compact", "large"] as const
export type MiniPlayerSize = (typeof miniPlayerSizes)[number]

export interface MiniPlayerProps {
  /** 变体类型：player（默认）= 毛玻璃播放器；ranking = 榜单排名卡片 */
  variant?: MiniPlayerVariant
  /* ── Shared ── */
  /** 歌曲标题 / 有声书标题 */
  title: string
  /** 封面图片 URL */
  coverImage?: string
  /** 封面占位背景色（无 coverImage 时使用） */
  coverColor?: string
  /** 播放按钮回调 */
  onPlay?: () => void
  /** 自定义类名 */
  className?: string

  /* ── Player variant ── */
  /** 歌手名 */
  artist?: string
  /** 下一首按钮回调 */
  onNext?: () => void
  /** 播放列表按钮回调 */
  onPlaylist?: () => void
  /** 播放按钮中的图标节点，默认使用 PlayFillIcon */
  playIcon?: ReactNode
  /** 下一首按钮中的图标节点 */
  skipIcon?: ReactNode
  /** 播放列表按钮中的图标节点 */
  listIcon?: ReactNode
  /** 尺寸变体：compact（默认）= 40px 高；large = 56px 高（仅 player variant 使用） */
  size?: MiniPlayerSize

  /* ── Ranking variant ── */
  /** 排名序号（自动补零为三位数前缀，如 1 → "001"） */
  排名?: number
  /** 封面图 URL（ranking 变体中文别名，等价于 coverImage） */
  封面图?: string
  /** 作者 / 播音 副标题 */
  副标题?: string
  /** 是否正在播放（显示红色指示器） */
  播放中?: boolean
  /** 菜单按钮回调 */
  onMenu?: () => void
}

/* ─── Player variant ─── */

function PlayerLayout({
  title,
  artist,
  coverImage,
  coverColor = "#E8734A",
  onPlay,
  onNext,
  onPlaylist,
  playIcon = <PlayFillIcon />,
  skipIcon = <SkipNextIcon />,
  listIcon = <PlaylistIcon />,
  size = "compact",
}: MiniPlayerProps) {
  return (
    <div className={cn("mini-player", `mini-player--${size}`)}>
      {/* Material layers — floating-thin 毛玻璃材质 */}
      {materialLayerClassNames.map((layerClassName) => (
        <div
          className={cn("hm-material-style-layer", layerClassName)}
          key={layerClassName}
        />
      ))}
      <div
        className="mini-player__cover"
        style={
          coverImage
            ? { backgroundImage: `url(${coverImage})`, backgroundSize: "cover", backgroundPosition: "center" }
            : { backgroundColor: coverColor }
        }
      />
      <div className="mini-player__info">
        <span className="mini-player__title">{title}</span>
        <span className="mini-player__artist">{artist}</span>
      </div>
      <ListContainer className="mini-player__controls">
        <button className="pixso-list-item mini-player__btn mini-player__btn--play" onClick={onPlay} aria-label="播放">
          {playIcon}
        </button>
        <button className="pixso-list-item mini-player__btn mini-player__btn--skip" onClick={onNext} aria-label="下一首">
          {skipIcon}
        </button>
        <button className="pixso-list-item mini-player__btn mini-player__btn--list" onClick={onPlaylist} aria-label="播放列表">
          {listIcon}
        </button>
      </ListContainer>
    </div>
  )
}

/* ─── Ranking variant ─── */

function RankingLayout({
  title,
  排名,
  副标题,
  coverImage,
  封面图,
  播放中 = false,
  onPlay,
  onMenu,
}: MiniPlayerProps) {
  const coverSrc = 封面图 ?? coverImage
  const rankPrefix =
    排名 !== undefined ? String(排名).padStart(3, "0") : ""

  return (
    <div className="mini-player__ranking">
      {/* Material layers — 复用 MiniPlayerCard floating-thin 毛玻璃材质 */}
      {materialLayerClassNames.map((layerClassName) => (
        <div
          className={cn("hm-material-style-layer", layerClassName)}
          key={layerClassName}
        />
      ))}

      {/* 封面图区域 — 32×32px */}
      <div className="mini-player__ranking-cover">
        {/* 封面模糊投影 */}
        <div className="mini-player__ranking-cover-shadow">
          {coverSrc ? (
            <img alt="" className="mini-player__ranking-cover-shadow-img" src={coverSrc} />
          ) : null}
        </div>
        {coverSrc ? (
          <img alt={title} className="mini-player__ranking-cover-img" src={coverSrc} />
        ) : (
          <div className="mini-player__ranking-cover-placeholder" />
        )}
      </div>

      {/* 文本信息 */}
      <div className="mini-player__ranking-text">
        <span className="mini-player__ranking-title">
          {播放中 && (
            <span className="mini-player__ranking-playing-dot" aria-hidden="true" />
          )}
          {rankPrefix ? (
            <span className="mini-player__ranking-rank-prefix">{rankPrefix} </span>
          ) : null}
          {title}
        </span>
        {副标题 && (
          <span className="mini-player__ranking-subtitle">
            {副标题}
          </span>
        )}
      </div>

      {/* 控制图标 — 播放 + 菜单 */}
      <ListContainer className="mini-player__ranking-icons">
        <button
          aria-label={播放中 ? "暂停" : "播放"}
          className={cn(
            "pixso-list-item",
            "mini-player__ranking-icon-btn",
            播放中 && "mini-player__ranking-icon-btn--playing",
          )}
          onClick={onPlay}
          type="button"
        >
          <RankingPlayIcon />
        </button>
        <button
          aria-label="菜单"
          className="pixso-list-item mini-player__ranking-icon-btn"
          onClick={onMenu}
          type="button"
        >
          <RankingMenuIcon />
        </button>
      </ListContainer>
    </div>
  )
}

/* ─── Main Component ─── */

export function MiniPlayer(props: MiniPlayerProps) {
  const { variant = "player", className } = props

  if (variant === "ranking") {
    return (
      <div className={className}>
        <RankingLayout {...props} />
      </div>
    )
  }

  return (
    <PlayerLayout {...props} />
  )
}
