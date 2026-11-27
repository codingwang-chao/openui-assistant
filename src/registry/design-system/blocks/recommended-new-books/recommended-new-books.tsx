import { type HTMLAttributes, type ReactNode } from "react"

import book5CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book5.png"
const book5Cover = (book5CoverAsset as unknown as { src: string }).src
import book6CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book6.png"
const book6Cover = (book6CoverAsset as unknown as { src: string }).src
import book7CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book7.png"
const book7Cover = (book7CoverAsset as unknown as { src: string }).src
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { Divider } from "@/registry/design-system/components/Views/Divider"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./recommended-new-books.css"

interface RecommendedNewBooksItem {
  coverImage?: string
  title?: ReactNode
  author?: ReactNode
  rating?: ReactNode
  category?: ReactNode
  popularity?: ReactNode
}

interface RecommendedNewBooksProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  标题?: ReactNode
  描述?: ReactNode
  更多标签?: string
  on更多点击?: () => void
  书籍列表?: RecommendedNewBooksItem[]
  色彩模式?: "dark" | "light"
}

const defaultBooks: RecommendedNewBooksItem[] = [
  {
    coverImage: book5Cover,
    title: "瓦尔登湖",
    author: "亨利·戴维·梭罗",
    rating: "9.2",
    category: "经典文学",
    popularity: "4万人气",
  },
  {
    coverImage: book6Cover,
    title: "山非山",
    author: "珍妮弗·拉夫",
    rating: "9.2",
    category: "经典文学",
    popularity: "4万人气",
  },
  {
    coverImage: book7Cover,
    title: "中国妆束",
    author: "左丘萌",
    rating: "9.2",
    category: "经典文学",
    popularity: "4万人气",
  },
]

function RecommendedNewBooks({
  标题 = "新书强推",
  描述 = "最新品质好书等你来读！",
  更多标签 = "查看更多新书",
  on更多点击,
  书籍列表 = defaultBooks,
  色彩模式 = "dark",
  className,
  ...props
}: RecommendedNewBooksProps) {
  return (
    <section
      className={cn("recommended-new-books", className)}
      data-color-mode={色彩模式}
      aria-label={typeof 标题 === "string" ? 标题 : "Recommended new books"}
      {...props}
    >
      <header className="recommended-new-books__header">
        <div className="recommended-new-books__heading">
          <h2 className="recommended-new-books__title">{标题}</h2>
          <p className="recommended-new-books__description">{描述}</p>
        </div>
        <button
          type="button"
          className="recommended-new-books__more"
          aria-label={更多标签}
          onClick={on更多点击}
        >
          <HMSymbolIcon
            name="chevron_right"
            size={24}
            aria-hidden="true"
          />
        </button>
      </header>

      <ListContainer className="recommended-new-books__list" role="list">
        {书籍列表.map((book, index) => (
          <article
            className={cn("recommended-new-books__item", "pixso-list-item")}
            key={`${book.title ?? "book"}-${index}`}
            role="listitem"
          >
            <div className="recommended-new-books__cover-stack">
              <div className="recommended-new-books__cover-wrap">
                <img
                  className="recommended-new-books__cover"
                  src={book.coverImage}
                  alt={typeof book.title === "string" ? book.title : ""}
                />
                <span
                  className="recommended-new-books__spine"
                  aria-hidden="true"
                />
              </div>
              <span
                className="recommended-new-books__cover-shadow"
                aria-hidden="true"
              />
            </div>

            <div className="recommended-new-books__copy">
              <h3 className="recommended-new-books__book-title">
                {book.title}
              </h3>
              <p className="recommended-new-books__author">{book.author}</p>
              <div className="recommended-new-books__meta">
                <span className="recommended-new-books__rating">
                  <HMSymbolIcon
                    name="star_fill"
                    size={12}
                    aria-hidden="true"
                  />
                  {book.rating}
                </span>
                <Divider
                  方向="vertical"
                  尺寸="1"
                  颜色="var(--recommended-new-books-divider)"
                  className="recommended-new-books__divider"
                  aria-hidden="true"
                />
                <span>{book.category}</span>
                <Divider
                  方向="vertical"
                  尺寸="1"
                  颜色="var(--recommended-new-books-divider)"
                  className="recommended-new-books__divider"
                  aria-hidden="true"
                />
                <span>{book.popularity}</span>
              </div>
            </div>
          </article>
        ))}
      </ListContainer>
    </section>
  )
}

export { RecommendedNewBooks }
export type { RecommendedNewBooksItem, RecommendedNewBooksProps }
