import { forwardRef } from "react"
import type { HTMLAttributes, ReactNode } from "react"

import { Divider } from "@/registry/design-system/components/Views/Divider"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import defaultCover1Asset from "./assets/game1.png"
const defaultCover1 = (defaultCover1Asset as unknown as { src: string }).src
import defaultCover2Asset from "./assets/game2.png"
const defaultCover2 = (defaultCover2Asset as unknown as { src: string }).src
import defaultCover3Asset from "./assets/game3.png"
const defaultCover3 = (defaultCover3Asset as unknown as { src: string }).src
import defaultCover4Asset from "./assets/game4.png"
const defaultCover4 = (defaultCover4Asset as unknown as { src: string }).src
import gameProp1Asset from "./assets/game-prop1.png"
const gameProp1 = (gameProp1Asset as unknown as { src: string }).src
import gameProp2Asset from "./assets/game-prop2.png"
const gameProp2 = (gameProp2Asset as unknown as { src: string }).src
import gameProp3Asset from "./assets/game-prop3.png"
const gameProp3 = (gameProp3Asset as unknown as { src: string }).src
import tabbarImgAsset from "./assets/tabbar 本体无阴影.png"
const tabbarImg = (tabbarImgAsset as unknown as { src: string }).src

import "./my-game-review.css"

interface GameReviewItem {
  /** 分类标签（如 "大版本更新"） */
  分类标签?: ReactNode
  /** 头部操作文案（如 "查看"） */
  头部操作?: ReactNode
  /** 游戏标题（如 "第8月福利活动【兵火之歌】即将开启!"） */
  名称?: ReactNode
  /** 日期文案（如 "2026/04/16"） */
  日期?: ReactNode
  /** 游戏封面图 */
  封面图?: string
  /** 左下按钮文案（如 "去圈子"） */
  左下按钮?: ReactNode
  /** 底部链接文案（如 "「官方教程」开红必备训..."） */
  底部链接文案?: ReactNode
  /** 道具图列表（3张 40×40px 图片，用于签到类卡片） */
  道具图?: string[]
}

interface MyGameReviewProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** 游戏卡片列表 */
  游戏列表?: GameReviewItem[]
  /** 区块标题（如 "我的游戏"） */
  标题?: ReactNode
  /** 区块副标题（如 "你最近在玩的游戏"） */
  副标题?: ReactNode
  /** 是否显示右侧箭头 */
  显示箭头?: boolean
}

const DEFAULT_ITEMS: GameReviewItem[] = [
  {
    分类标签: "大版本更新",
    头部操作: "查看",
    名称: "第8月福利活动【兵火之歌】即将开启!",
    日期: "2026/04/16",
    封面图: defaultCover1,
    左下按钮: "去圈子",
    底部链接文案: "「官方教程」开红必备训...",
  },
  {
    分类标签: "每日签到",
    头部操作: "去领取",
    道具图: [gameProp1, gameProp2, gameProp3],
    日期: "2025/10/2—2025/10/31",
    封面图: defaultCover2,
    左下按钮: "去圈子",
    底部链接文案: "若陀龙王副本奖励一览",
  },
  {
    分类标签: "内容精选",
    头部操作: "查看",
    名称: "感受勇气、自由与爱！姆明季来访你最喜欢哪件物品？",
    日期: "2026/04/16",
    封面图: defaultCover3,
    左下按钮: "去圈子",
    底部链接文案: "全新月之舞版本更新筹划",
  },
  {
    分类标签: "活动",
    头部操作: "立即参与",
    名称: "预约活动已开启｜邀请好友定居海特洛!",
    日期: "2026/04/16",
    封面图: defaultCover4,
    左下按钮: "去圈子",
    底部链接文案: "回天之力限时秘籍开放领取",
  },
]

const MyGameReview = forwardRef<HTMLElement, MyGameReviewProps>(
  function MyGameReview(
    {
      游戏列表 = DEFAULT_ITEMS,
      标题 = "我的游戏",
      副标题 = "你最近在玩的游戏",
      显示箭头 = true,
      className,
      style,
      ...props
    },
    ref,
  ) {
    return (
      <section
        ref={ref}
        className={cn("my-game-review", className)}
        aria-label={typeof 标题 === "string" ? 标题 : "Game review"}
        style={style}
        {...props}
      >
        {/* 顶部 Sub Header */}
        <div className="my-game-review__subheader">
          <div className="my-game-review__subheader-text">
            {标题 ? <h2 className="my-game-review__subheader-title">{标题}</h2> : null}
            {副标题 ? <p className="my-game-review__subheader-subtitle">{副标题}</p> : null}
          </div>
          {显示箭头 ? (
            <HMSymbolIcon
              name="chevron_right"
              size={24}
              className="my-game-review__subheader-arrow"
            />
          ) : null}
        </div>

        <ListContainer className="my-game-review__scroll">
          {游戏列表.map((item, i) => (
            <article key={i} className="pixso-list-item my-game-review__card">
              {/* 左栏：封面图 + 去圈子按钮 */}
              <div className="my-game-review__card-left">
                <img
                  className="my-game-review__card-cover"
                  src={item.封面图}
                  alt={typeof item.名称 === "string" ? item.名称 : `Game ${i + 1}`}
                />
                {item.左下按钮 ? (
                  <button type="button" className="my-game-review__card-left-btn">
                    {item.左下按钮}
                  </button>
                ) : null}
              </div>

              {/* 虚线分隔 */}
              <Divider
                方向="vertical"
                尺寸="1"
                样式="dashed"
                颜色="var(--mgr-divider-color)"
                className="my-game-review__card-divider"
                aria-hidden="true"
              />

              {/* 右栏：头部 | 内容区 | 底部链接 */}
              <div className="my-game-review__card-right">
                <div className="my-game-review__card-header">
                  <div className="my-game-review__card-header-left">
                    <HMSymbolIcon
                      name="bell_fill"
                      size={14}
                      className="my-game-review__card-header-icon"
                    />
                    <span className="my-game-review__card-header-label">{item.分类标签}</span>
                  </div>
                  {item.头部操作 ? (
                    <button type="button" className="my-game-review__card-header-action">
                      {item.头部操作}
                      <HMSymbolIcon
                        name="chevron_right"
                        size={12}
                        className="my-game-review__card-header-arrow"
                      />
                    </button>
                  ) : null}
                </div>

                {/* 内容区：道具图叠加 tabbar+ 日期 或 标题+日期 */}
                {item.道具图 && item.道具图.length > 0 ? (
                  <div className="my-game-review__card-props-section">
                    <ListContainer className="my-game-review__card-props">
                      {item.道具图.slice(0, 3).map((url, j) => (
                        <div key={j} className="pixso-list-item my-game-review__card-prop-item">
                          <img
                            className="my-game-review__card-tabbar"
                            src={tabbarImg}
                            alt=""
                          />
                          <img
                            className="my-game-review__card-prop-img"
                            src={url}
                            alt={`Prop ${j + 1}`}
                          />
                        </div>
                      ))}
                    </ListContainer>
                    {item.日期 ? (
                      <span className="my-game-review__card-date">{item.日期}</span>
                    ) : null}
                  </div>
                ) : (
                  <div className="my-game-review__card-text-group">
                    {item.名称 ? (
                      <h3 className="my-game-review__card-title">{item.名称}</h3>
                    ) : null}
                    {item.日期 ? (
                      <span className="my-game-review__card-date">{item.日期}</span>
                    ) : null}
                  </div>
                )}

                {item.底部链接文案 ? (
                  <div className="my-game-review__card-bottom-link">
                    <HMSymbolIcon
                      name="star_fill"
                      size={12}
                      className="my-game-review__card-bottom-icon"
                    />
                    <span className="my-game-review__card-bottom-text">{item.底部链接文案}</span>
                    <HMSymbolIcon
                      name="chevron_right"
                      size={12}
                      className="my-game-review__card-bottom-arrow"
                    />
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </ListContainer>
      </section>
    )
  },
)

export { MyGameReview }
export type { MyGameReviewProps, GameReviewItem }
