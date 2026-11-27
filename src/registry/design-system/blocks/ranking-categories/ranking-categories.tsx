import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./ranking-categories.css"

/* ─── Types ─── */

export interface RankingCategoriesItem {
  标签?: string
  激活?: boolean
}

export interface RankingCategoriesProps {
  categories?: RankingCategoriesItem[]
  className?: string
}

/* ─── Wheat Icon — 7 层麦穗矢量
   design_to_code (37:56491) 精确还原:
   Left 组件 (2:66801) 含 7 个 SVG 矢量层
   每层在 6×15px 容器内绝对定位 */

/* eslint-disable react/no-unknown-property */
function WheatVectors() {
  return (
    <>
      <span className="rc__wv rc__wv--66822" />
      <span className="rc__wv rc__wv--66819" />
      <span className="rc__wv rc__wv--66816" />
      <span className="rc__wv rc__wv--66813" />
      <span className="rc__wv rc__wv--66810" />
      <span className="rc__wv rc__wv--66807" />
      <span className="rc__wv rc__wv--66804" />
    </>
  )
}

/* ─── Category Item ─── */

function RankingCategoriesItem({
  标签,
  激活 = false,
  className,
}: RankingCategoriesItem & { className?: string }) {
  if (激活) {
    return (
      <div className={cn("rc__item rc__item--active", className)}>
        <div className="rc__item-inner">
          <div className="rc__active-frame">
            {/* 金色文字 — left:8 top:0 */}
            <span className="rc__active-label">{标签}</span>
            {/* 左麦穗 — symbol left:0 top:2 */}
            <span className="rc__wheat rc__wheat--left">
              <WheatVectors />
            </span>
            {/* 右麦穗 — symbol left:44 top:2，镜像 */}
            <span className="rc__wheat rc__wheat--right">
              <WheatVectors />
            </span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("rc__item", className)}>
      <div className="rc__item-inner">
        <span className="rc__label">{标签}</span>
      </div>
    </div>
  )
}

/* ─── Main Component ─── */

export function RankingCategories({ categories = [], className }: RankingCategoriesProps) {
  return (
    <ListContainer className={cn("rc", className)}>
      {categories.map((cat, index) => (
        <RankingCategoriesItem
          className="pixso-list-item"
          key={index}
          标签={cat.标签}
          激活={cat.激活}
        />
      ))}
    </ListContainer>
  )
}

export default RankingCategories
