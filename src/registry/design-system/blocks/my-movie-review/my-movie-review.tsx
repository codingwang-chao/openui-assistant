import { type HTMLAttributes, type ReactNode } from "react"

import { Badge } from "@/registry/design-system/components/Views/Badge"
import { SubHeader } from "@/registry/design-system/components/Views/SubHeader"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import cover1Asset from "./assets/movie1.png"
const cover1 = (cover1Asset as unknown as { src: string }).src
import cover2Asset from "./assets/movie2.png"
const cover2 = (cover2Asset as unknown as { src: string }).src
import cover3Asset from "./assets/movie3.png"
const cover3 = (cover3Asset as unknown as { src: string }).src

import "./my-movie-review.css"

interface MyMovieReviewItem {
  标题?: ReactNode
  描述?: ReactNode
  封面图?: string
  追看标签?: string
}

interface MyMovieReviewProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  标题?: ReactNode
  操作文本?: string
  on更多点击?: () => void
  影片列表?: MyMovieReviewItem[]
  色彩模式?: "dark" | "light"
}

const defaultMovies: MyMovieReviewItem[] = [
  {
    标题: "沙丘2",
    描述: "经典年度科幻大作",
    封面图: cover1,
    追看标签: "您正在追",
  },
  {
    标题: "铁血战士狩猎",
    描述: "重磅归来！无敌英雄",
    封面图: cover2,
    追看标签: "您正在追",
  },
  {
    标题: "三体",
    描述: "外星文明入侵地球",
    封面图: cover3,
    追看标签: "您正在追",
  },
]

function MyMovieReview({
  标题 = "欢迎你回来续看",
  操作文本 = "更多",
  on更多点击,
  影片列表 = defaultMovies,
  色彩模式 = "dark",
  className,
  ...props
}: MyMovieReviewProps) {
  return (
    <section
      className={cn("my-movie-review", className)}
      data-color-mode={色彩模式}
      aria-label={typeof 标题 === "string" ? 标题 : "My movie review"}
      {...props}
    >
      <SubHeader
        左侧类型="title"
        右侧类型="arrow"
        标题={typeof 标题 === "string" ? 标题 : "欢迎你回来续看"}
        操作文本={操作文本}
        onAction={on更多点击}
        className="my-movie-review__subheader"
      />

      <ListContainer className="my-movie-review__scroll">
        {影片列表.slice(0, 6).map((movie, index) => (
          <article
            className="pixso-list-item my-movie-review__card"
            key={`${movie.标题 ?? "movie"}-${index}`}
          >
            <div className="my-movie-review__poster">
              {movie.封面图 ? (
                <img
                  className="my-movie-review__poster-img"
                  src={movie.封面图}
                  alt={typeof movie.标题 === "string" ? movie.标题 : ""}
                />
              ) : null}
              {movie.追看标签 ? (
                <Badge
                  类型="Longest text"
                  count={movie.追看标签}
                  className="my-movie-review__badge"
                />
              ) : null}
            </div>

            <div className="my-movie-review__text">
              <span className="my-movie-review__title">{movie.标题}</span>
              <span className="my-movie-review__description">{movie.描述}</span>
            </div>
          </article>
        ))}
      </ListContainer>
    </section>
  )
}

export { MyMovieReview }
export type { MyMovieReviewItem, MyMovieReviewProps }
