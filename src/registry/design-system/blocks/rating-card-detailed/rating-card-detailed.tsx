import { forwardRef } from "react"
import type { HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"
import { RatingPhone } from "@/registry/design-system/components/Selection/RatingPhone"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"

import "./rating-card-detailed.css"

interface RatingCardDetailedProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 头像图片URL，对应 DSL 节点 22:12499/22:12514 */
  头像?: string
  /** 用户名称，对应 DSL 节点 22:12500 */
  用户名?: string
  /** 评分（1-5），对应 DSL 节点 22:12502-22:12507 */
  评分?: 1 | 2 | 3 | 4 | 5
  /** 评分描述文案，对应 DSL 节点 22:12509 */
  评分描述?: string
  /** 是否显示精选徽章，对应 DSL 节点 22:12510 */
  精选?: boolean
  /** 来源文案，对应 DSL 节点 22:12513 */
  来源?: string
  /** 评论正文内容，对应 DSL 节点 22:12515 */
  评论内容?: string
  /** 图片URL列表（最多3张），对应 DSL 节点 22:12517/22:12518/22:12519 */
  图片列表?: string[]
  /** 日期文案，对应 DSL 节点 22:12522 */
  日期?: string
}

const RatingCardDetailed = forwardRef<HTMLDivElement, RatingCardDetailedProps>(
  function RatingCardDetailed(
    {
      头像 = "https://i.pravatar.cc/64?img=5",
      用户名 = "大众点评网友",
      评分 = 4,
      评分描述 = "很不错",
      精选 = true,
      来源 = "来自大众点评",
      评论内容 = "谁能想到这是奈雪啊，古色古香稳重的礼品店，精致考究闲地点氛围，味道不错，很好是喝，就...",
      图片列表 = [
        "https://picsum.photos/seed/review1/96/96",
        "https://picsum.photos/seed/review2/96/96",
        "https://picsum.photos/seed/review3/96/96",
      ],
      日期 = "2024/3/2",
      className,
      ...props
    },
    ref
  ) {
    return (
      <div
        ref={ref}
        className={cn("rcd-card", className)}
        {...props}
      >
        {/* Header */}
        <div className="rcd-header">
          <div className="rcd-header__left">
            {/* Avatar */}
            <div className="rcd-avatar">
              {头像 ? (
                <img
                  className="rcd-avatar__img"
                  src={头像}
                  alt={用户名}
                />
              ) : (
                <div className="rcd-avatar__placeholder" aria-hidden="true" />
              )}
            </div>

            {/* Name + Rating row */}
            <div className="rcd-header__info">
              <span className="rcd-header__name">{用户名}</span>

              <div className="rcd-header__rating-row">
                <RatingPhone
                  value={评分}
                  max={5}
                  readOnly
                  className="rcd-stars"
                />
                <span className="rcd-header__rating-text">{评分描述}</span>
              </div>
            </div>
          </div>

          <div className="rcd-header__right">
            {精选 && <span className="rcd-badge">精选</span>}
            <span className="rcd-header__source">{来源}</span>
          </div>
        </div>

        {/* Review text */}
        <p className="rcd-body">{评论内容}</p>

        {/* Images */}
        {图片列表.length > 0 && (
          <ListContainer className="rcd-images">
            {图片列表.slice(0, 3).map((url, i) => (
              <img
                key={i}
                className="pixso-list-item rcd-images__item"
                src={url}
                alt={`图片 ${i + 1}`}
              />
            ))}
          </ListContainer>
        )}

        {/* Footer */}
        <div className="rcd-footer">
          <span className="rcd-footer__date">{日期}</span>
          <svg
            className="rcd-footer__icon"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="8" cy="5.5" r="1.25" fill="currentColor" />
            <circle cx="8" cy="10.5" r="1.25" fill="currentColor" />
          </svg>
        </div>
      </div>
    )
  }
)

export { RatingCardDetailed }
export type { RatingCardDetailedProps }
