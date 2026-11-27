import { type HTMLAttributes, type ReactNode } from "react"

import { SubHeader } from "@/registry/design-system/components/Views/SubHeader"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import playIconAsset from "./assets/ic_play_24.png"
const playIcon = (playIconAsset as unknown as { src: string }).src
import music1Asset from "./assets/music1.png"
const music1 = (music1Asset as unknown as { src: string }).src
import music2Asset from "./assets/music2.png"
const music2 = (music2Asset as unknown as { src: string }).src
import music3Asset from "./assets/music3.png"
const music3 = (music3Asset as unknown as { src: string }).src

import "./music-recommended.css"

interface MusicRecommendedItem {
  封面图?: string
  标题?: ReactNode
  热度?: ReactNode
}

interface MusicRecommendedProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  标题?: string
  on更多点击?: () => void
  推荐列表?: MusicRecommendedItem[]
  色彩模式?: "dark" | "light"
}

const defaultItems: MusicRecommendedItem[] = [
  {
    封面图: music1,
    标题: "暗夜歌剧心跳",
    热度: "257W",
  },
  {
    封面图: music2,
    标题: "贝多芬黑胶馆",
    热度: "257W",
  },
  {
    封面图: music3,
    标题: "舒伯特浪漫集",
    热度: "257W",
  },
]

function MusicRecommended({
  标题 = "Hi Raven，为你推荐",
  on更多点击,
  推荐列表 = defaultItems,
  色彩模式 = "dark",
  className,
  ...props
}: MusicRecommendedProps) {
  return (
    <section
      className={cn("music-recommended", className)}
      data-color-mode={色彩模式}
      aria-label={标题}
      {...props}
    >
      <SubHeader
        左侧类型="title"
        右侧类型="arrow"
        标题={标题}
        操作文本=""
        onAction={on更多点击}
        className="music-recommended__subheader"
      />

      <ListContainer className="music-recommended__list" role="list">
        {推荐列表.slice(0, 6).map((item, index) => (
          <article
            className="pixso-list-item music-recommended__item"
            key={`${item.标题 ?? "music"}-${index}`}
            role="listitem"
          >
            <div className="music-recommended__cover-wrap">
              {item.封面图 ? (
                <img
                  className="music-recommended__cover"
                  src={item.封面图}
                  alt={typeof item.标题 === "string" ? item.标题 : ""}
                />
              ) : null}
              <div className="music-recommended__play-row" aria-label={`播放量 ${item.热度 ?? ""}`}>
                <img className="music-recommended__play-icon" src={playIcon} alt="" />
                <span className="music-recommended__heat">{item.热度}</span>
              </div>
            </div>
            <p className="music-recommended__title">{item.标题}</p>
          </article>
        ))}
      </ListContainer>
    </section>
  )
}

export { MusicRecommended }
export type { MusicRecommendedItem, MusicRecommendedProps }
