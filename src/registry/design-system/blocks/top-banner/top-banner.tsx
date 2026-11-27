import type { CSSProperties, HTMLAttributes, ReactNode } from "react"

import { Badge } from "@/registry/design-system/components/Views/Badge"
import { SwiperDot } from "@/registry/design-system/components/Navigation/SwiperDot"
import { cn } from "@/registry/design-system/lib/utils"
import defaultCoverImageAsset from "./assets/book8.png"
const defaultCoverImage = (defaultCoverImageAsset as unknown as { src: string }).src

import backgroundImageAsset from "./assets/forest-background.png"
const backgroundImage = (backgroundImageAsset as unknown as { src: string }).src
import "./top-banner.css"

interface TopBannerProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  标题?: ReactNode
  描述?: ReactNode
  标签?: ReactNode
  书封图片?: string
  背景图片?: string
  当前页?: number
  页数?: 2 | 3 | 4 | 5 | 6
  书名Alt?: string
}

function TopBanner({
  标题 = "南方有嘉木",
  描述 = "三级阶梯顺序，呈现出荒原到人间的变化",
  标签 = "文学",
  书封图片 = defaultCoverImage,
  背景图片 = backgroundImage,
  当前页 = 0,
  页数 = 5,
  书名Alt = typeof 标题 === "string" ? 标题 : "book cover",
  className,
  style,
  ...props
}: TopBannerProps) {
  return (
    <section
      className={cn("top-banner", className)}
      aria-label={typeof 标题 === "string" ? 标题 : "Top banner"}
      style={{
        ...style,
        "--top-banner-bg": `url(${背景图片})`,
      } as CSSProperties}
      {...props}
    >
      <div className="top-banner__media" aria-hidden="true" />
      <span className="top-banner__smart-gradient" aria-hidden="true" />
      <div className="top-banner__veil" aria-hidden="true">
        <span className="top-banner__veil-layer top-banner__veil-layer--top" />
        <span className="top-banner__veil-layer top-banner__veil-layer--bottom" />
      </div>
      <span className="top-banner__super-line" aria-hidden="true" />

      <div className="top-banner__content">
        <div className="top-banner__foreground">
          <div className="top-banner__book-wrap">
            <img className="top-banner__book-cover" src={书封图片} alt={书名Alt} />
          </div>
        </div>

        <h2 className="top-banner__title">{标题}</h2>

        <div className="top-banner__meta">
          <Badge 类型="Longest text" className="top-banner__tag">
            {标签}
          </Badge>
          <p className="top-banner__description">{描述}</p>
        </div>

        <SwiperDot
          className="top-banner__indicator"
          组数={页数}
          活跃索引={当前页}
          aria-label="Top banner carousel progress"
          {...{ "Multi Dot": "OFF" }}
        />
      </div>
    </section>
  )
}

export { TopBanner }
export type { TopBannerProps }
