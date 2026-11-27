import type { CSSProperties, HTMLAttributes, ReactNode } from "react"

import { Badge } from "@/registry/design-system/components/Views/Badge"
import { SwiperDot } from "@/registry/design-system/components/Navigation/SwiperDot"
import { cn } from "@/registry/design-system/lib/utils"

import gameBackgroundImageAsset from "./assets/game-background.png"
const gameBackgroundImage = (gameBackgroundImageAsset as unknown as { src: string }).src
import gameForegroundImageAsset from "./assets/game-foreground.png"
const gameForegroundImage = (gameForegroundImageAsset as unknown as { src: string }).src
import movieBackgroundImageAsset from "./assets/movie- background.png"
const movieBackgroundImage = (movieBackgroundImageAsset as unknown as { src: string }).src
import movieForegroundImageAsset from "./assets/movie-foreground.png"
const movieForegroundImage = (movieForegroundImageAsset as unknown as { src: string }).src
import musicBackgroundImageAsset from "./assets/music-background.png"
const musicBackgroundImage = (musicBackgroundImageAsset as unknown as { src: string }).src
import musicForegroundImageAsset from "./assets/music-foreground.png"
const musicForegroundImage = (musicForegroundImageAsset as unknown as { src: string }).src
import "./top-banner-2.css"

const topBanner2Scenes = ["game", "music", "movie"] as const
type TopBanner2Scene = (typeof topBanner2Scenes)[number]

interface TopBanner2Preset {
  标题: ReactNode
  描述: ReactNode
  标签: ReactNode
  背景图片: string
  Logo图片: string
  智能渐变色: string
}

const topBanner2Presets: Record<TopBanner2Scene, TopBanner2Preset> = {
  game: {
    标题: "",
    描述: "奇幻色彩龙佑之邦，人类和龙和谐生活在一起",
    标签: "动画",
    背景图片: gameBackgroundImage,
    Logo图片: gameForegroundImage,
    智能渐变色: "#332F15",
  },
  music: {
    标题: "",
    描述: "第66届格莱美音乐奖大预测",
    标签: "专题",
    背景图片: musicBackgroundImage,
    Logo图片: musicForegroundImage,
    智能渐变色: "#3B1B0C",
  },
  movie: {
    标题: "",
    描述: "双雄对峙，白夜真相再度浮现",
    标签: "悬疑",
    背景图片: movieBackgroundImage,
    Logo图片: movieForegroundImage,
    智能渐变色: "#102120",
  },
}

interface TopBanner2Props extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  场景?: TopBanner2Scene
  标题?: ReactNode
  描述?: ReactNode
  标签?: ReactNode
  背景图片?: string
  Logo图片?: string
  智能渐变色?: string
  当前页?: number
  页数?: 2 | 3 | 4 | 5 | 6
}

function TopBanner2({
  场景 = "game",
  标题,
  描述,
  标签,
  背景图片,
  Logo图片,
  智能渐变色,
  当前页 = 0,
  页数 = 5,
  className,
  style,
  ...props
}: TopBanner2Props) {
  const preset = topBanner2Presets[场景]
  const resolvedTitle = 标题 ?? preset.标题
  const resolvedDescription = 描述 ?? preset.描述
  const resolvedTag = 标签 ?? preset.标签
  const resolvedBackground = 背景图片 ?? preset.背景图片
  const resolvedLogo = Logo图片 ?? preset.Logo图片
  const resolvedSmartColor = 智能渐变色 ?? preset.智能渐变色

  return (
    <section
      className={cn("top-banner-2", className)}
      data-scene={场景}
      aria-label={typeof resolvedTitle === "string" && resolvedTitle ? resolvedTitle : "Top banner 2"}
      style={{
        ...style,
        "--top-banner-2-bg": `url(${resolvedBackground})`,
        "--top-banner-2-smart-color": resolvedSmartColor,
      } as CSSProperties}
      {...props}
    >
      <div className="top-banner-2__media" aria-hidden="true" />
      <span className="top-banner-2__smart-gradient" aria-hidden="true" />
      <div className="top-banner-2__veil" aria-hidden="true">
        <span className="top-banner-2__veil-layer top-banner-2__veil-layer--top" />
        <span className="top-banner-2__veil-layer top-banner-2__veil-layer--bottom" />
      </div>
      <span className="top-banner-2__super-line" aria-hidden="true" />

      <div className="top-banner-2__content">
        <div className="top-banner-2__foreground">
          <div className="top-banner-2__logo-wrap">
            <img className="top-banner-2__logo" src={resolvedLogo} alt="Logo" />
          </div>
        </div>

        {resolvedTitle ? <h2 className="top-banner-2__title">{resolvedTitle}</h2> : null}

        <div className="top-banner-2__meta">
          <Badge 类型="Longest text" className="top-banner-2__tag">
            {resolvedTag}
          </Badge>
          {resolvedDescription ? <p className="top-banner-2__description">{resolvedDescription}</p> : null}
        </div>

        <SwiperDot
          className="top-banner-2__indicator"
          组数={页数}
          活跃索引={当前页}
          aria-label="Top banner 2 carousel progress"
          {...{ "Multi Dot": "OFF" }}
        />
      </div>
    </section>
  )
}

export { TopBanner2, topBanner2Presets, topBanner2Scenes }
export type { TopBanner2Props, TopBanner2Scene }
