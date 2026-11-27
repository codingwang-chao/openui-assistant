import { GridContainer } from "@/registry/design-system/container-components/GridContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./movie-grid-card.css"

/* ─── Types ─── */

export interface GridCardItem {
  id: string
  title: string
  rating: string
  vip?: boolean
  cover: string
}

export interface MovieGridCardProps {
  className?: string
  /** 影片列表 */
  items?: GridCardItem[]
}

/* ─── Default Data ─── */

import cover1Asset from "@/registry/design-system/pages/services-categories/assets/蒙版-1.png"
const cover1 = (cover1Asset as unknown as { src: string }).src
import cover2Asset from "@/registry/design-system/pages/services-categories/assets/蒙版-2.png"
const cover2 = (cover2Asset as unknown as { src: string }).src
import cover3Asset from "@/registry/design-system/pages/services-categories/assets/蒙版-3.png"
const cover3 = (cover3Asset as unknown as { src: string }).src
import cover4Asset from "@/registry/design-system/pages/services-categories/assets/蒙版-4.png"
const cover4 = (cover4Asset as unknown as { src: string }).src
import cover5Asset from "@/registry/design-system/pages/services-categories/assets/蒙版-5.png"
const cover5 = (cover5Asset as unknown as { src: string }).src
import cover6Asset from "@/registry/design-system/pages/services-categories/assets/蒙版-6.png"
const cover6 = (cover6Asset as unknown as { src: string }).src
import cover7Asset from "@/registry/design-system/pages/services-categories/assets/蒙版-7.png"
const cover7 = (cover7Asset as unknown as { src: string }).src
import cover8Asset from "@/registry/design-system/pages/services-categories/assets/蒙版-8.png"
const cover8 = (cover8Asset as unknown as { src: string }).src
import cover9Asset from "@/registry/design-system/pages/services-categories/assets/蒙版-9.png"
const cover9 = (cover9Asset as unknown as { src: string }).src

export const defaultGridCards: GridCardItem[] = [
  { id: "1", title: "夏日友晴天", rating: "8.7", vip: true, cover: cover1 },
  { id: "2", title: "勇敢传说", rating: "8.7", vip: true, cover: cover2 },
  { id: "3", title: "飞屋环游记", rating: "8.7", vip: true, cover: cover3 },
  { id: "4", title: "寻梦环游记", rating: "8.7", vip: true, cover: cover4 },
  { id: "5", title: "心灵奇旅", rating: "8.7", vip: true, cover: cover5 },
  { id: "6", title: "巴斯光年", rating: "8.7", vip: true, cover: cover6 },
  { id: "7", title: "玩具总动员", rating: "8.7", vip: true, cover: cover7 },
  { id: "8", title: "超人总动员", rating: "8.7", vip: true, cover: cover8 },
  { id: "9", title: "怪兽电力公司", rating: "8.7", vip: true, cover: cover9 },
]

/* ─── Sub-components ─── */

export function GridCard({ item, className }: { item: GridCardItem; className?: string }) {
  return (
    <div className={cn("movie-grid-card__card", className)}>
      <div className="movie-grid-card__poster">
        <img
          className="movie-grid-card__poster-img"
          src={item.cover}
          alt={item.title}
        />
        {item.vip && <span className="movie-grid-card__vip">VIP</span>}
        <div className="movie-grid-card__rating">
          <span className="movie-grid-card__rating-text">{item.rating}</span>
        </div>
      </div>
      <span className="movie-grid-card__title">{item.title}</span>
    </div>
  )
}

/* ─── Main Component ─── */

export function MovieGridCard({
  className,
  items = defaultGridCards,
}: MovieGridCardProps) {
  return (
    <GridContainer className={cn("movie-grid-card", className)}>
      {items.map((item) => (
        <GridCard className="pixso-grid-item" key={item.id} item={item} />
      ))}
    </GridContainer>
  )
}

export default MovieGridCard
