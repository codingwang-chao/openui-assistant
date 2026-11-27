import { type HTMLAttributes, type ReactNode } from "react"

import { Badge } from "@/registry/design-system/components/Views/Badge"
import { SubHeader } from "@/registry/design-system/components/Views/SubHeader"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import movie1Asset from "./assets/movie1.png"
const movie1 = (movie1Asset as unknown as { src: string }).src
import movie2Asset from "./assets/movie2.png"
const movie2 = (movie2Asset as unknown as { src: string }).src
import movie3Asset from "./assets/movie3.png"
const movie3 = (movie3Asset as unknown as { src: string }).src

import "./today-movie-list.css"

/** 单个影片卡片数据 */
interface MovieListItem {
  /** 影片标题 */
  标题?: ReactNode
  /** 影片描述/副标题 */
  描述?: ReactNode
  /** 封面图 */
  封面图?: string
  /** 信息角标文本（如 "24集全"、"VIP"、"8.7"） */
  角标文本?: string
  /** 角标类型 */
  角标类型?: "episode" | "vip" | "rating" | "none"
}

interface TodayMovieListProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** 区块标题 */
  标题?: ReactNode
  /** 区块描述/副标题 */
  描述?: ReactNode
  /** 右侧操作文本 */
  操作文本?: string
  /** 右侧箭头点击回调 */
  on更多点击?: () => void
  /** 影片卡片列表 */
  影片列表?: MovieListItem[]
  /** 色彩模式 */
  色彩模式?: "dark" | "light"
}

const defaultMovies: MovieListItem[] = [
  {
    标题: "有罪之身",
    描述: "魏大勋以身入局",
    封面图: movie1,
    角标文本: "更新至34集",
    角标类型: "episode",
  },
  {
    标题: "罚罪2",
    描述: "黄景瑜正邪对决",
    封面图: movie2,
    角标文本: "24集全",
    角标类型: "episode",
  },
  {
    标题: "生命树",
    描述: "边境生命守护者",
    封面图: movie3,
    角标文本: "30集全",
    角标类型: "episode",
  },
]

function TodayMovieList({
  标题 = "今日热播大片",
  描述 = "",
  操作文本 = "更多",
  on更多点击,
  影片列表 = defaultMovies,
  色彩模式 = "dark",
  className,
  ...props
}: TodayMovieListProps) {
  return (
    <section
      className={cn("today-movie-list", className)}
      data-color-mode={色彩模式}
      aria-label={typeof 标题 === "string" ? 标题 : "Today movie list"}
      {...props}
    >
      <SubHeader
        左侧类型="title"
        右侧类型="arrow"
        标题={typeof 标题 === "string" ? 标题 : "今日热播大片"}
        副标题={typeof 描述 === "string" ? 描述 : ""}
        操作文本={操作文本}
        onAction={on更多点击}
        className="today-movie-list__subheader"
      />

      <ListContainer className="today-movie-list__grid">
        {影片列表.slice(0, 3).map((movie, index) => (
          <article
            className="pixso-list-item today-movie-list__card"
            key={`${movie.标题 ?? "movie"}-${index}`}
          >
            <div className="today-movie-list__poster">
              {movie.封面图 && (
                <img
                  className="today-movie-list__poster-img"
                  src={movie.封面图}
                  alt={typeof movie.标题 === "string" ? movie.标题 : ""}
                />
              )}
              {movie.角标文本 && movie.角标类型 !== "none" ? (
                <Badge
                  类型={movie.角标类型 === "episode" ? "Longest text" : "Text"}
                  count={movie.角标文本}
                  className="today-movie-list__badge"
                />
              ) : null}
            </div>
            <div className="today-movie-list__text">
              <span className="today-movie-list__title">
                {movie.标题}
              </span>
              <span className="today-movie-list__description">
                {movie.描述}
              </span>
            </div>
          </article>
        ))}
      </ListContainer>
    </section>
  )
}

export { TodayMovieList }
export type { MovieListItem, TodayMovieListProps }
