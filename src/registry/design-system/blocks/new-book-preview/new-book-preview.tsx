import { type HTMLAttributes, type ReactNode } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import book2CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book2.png"
const book2Cover = (book2CoverAsset as unknown as { src: string }).src
import book3CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book3.png"
const book3Cover = (book3CoverAsset as unknown as { src: string }).src
import book4CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book4.png"
const book4Cover = (book4CoverAsset as unknown as { src: string }).src
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./new-book-preview.css"

interface BookItem {
  /** 封面图片 URL */
  coverImage?: string
  /** 书名 */
  title?: string
}

interface NewBookPreviewProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** 区块标题 */
  标题?: ReactNode
  /** "更多"按钮文本 */
  更多文本?: ReactNode
  /** "更多"按钮点击回调 */
  on更多点击?: () => void
  /** 书籍列表 */
  书籍列表?: BookItem[]
}

const defaultBooks: BookItem[] = [
  { coverImage: book2Cover, title: "老人与海" },
  { coverImage: book3Cover, title: "CLOD MOUN" },
  { coverImage: book4Cover, title: "巨人的方法" },
  { coverImage: book2Cover, title: "巨人的方法" },
]

function NewBookPreview({
  标题 = "新书速览",
  更多文本 = "更多",
  on更多点击,
  书籍列表 = defaultBooks,
  className,
  style,
  ...props
}: NewBookPreviewProps) {
  return (
    <article
      className={cn("new-book-preview", className)}
      style={style}
      {...props}
    >
      {/* Header */}
      <header className="new-book-preview__header">
        <h2 className="new-book-preview__title">{标题}</h2>
        <button
          type="button"
          className="new-book-preview__more"
          onClick={on更多点击}
        >
          <span>{更多文本}</span>
          <HMSymbolIcon name="chevron_right" size={24} />
        </button>
      </header>

      {/* Book scroller */}
      <ListContainer className="new-book-preview__scroller" role="list">
        {书籍列表.map((book, index) => (
          <div
            key={`book-${index}`}
            className={cn("new-book-preview__book", "pixso-list-item")}
            role="listitem"
          >
            {/* Cover */}
            <div className="new-book-preview__cover-wrapper">
              <img
                className="new-book-preview__cover"
                src={book.coverImage}
                alt={book.title ?? `Book ${index + 1}`}
              />
              {/* Book spine/edge shading layers — 3D effect */}
              <div className="new-book-preview__spine" aria-hidden="true" />
              <div className="new-book-preview__pages" aria-hidden="true" />
            </div>

            {/* Bottom fade shadow */}
            <div className="new-book-preview__shadow" aria-hidden="true" />

            {/* Title */}
            <p className="new-book-preview__book-name">{book.title}</p>
          </div>
        ))}
      </ListContainer>
    </article>
  )
}

export { NewBookPreview }
export type { NewBookPreviewProps, BookItem }
