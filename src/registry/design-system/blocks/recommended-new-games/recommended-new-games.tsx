import { type HTMLAttributes, type ReactNode } from "react"

import { Badge } from "@/registry/design-system/components/Views/Badge"
import { SubHeader } from "@/registry/design-system/components/Views/SubHeader"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import featuredBgAsset from "./assets/星战-background.png"
const featuredBg = (featuredBgAsset as unknown as { src: string }).src
import featuredLogoAsset from "./assets/星战-logo.png"
const featuredLogo = (featuredLogoAsset as unknown as { src: string }).src
import small1BgAsset from "./assets/Samolioti3-background.png"
const small1Bg = (small1BgAsset as unknown as { src: string }).src
import small1LogoAsset from "./assets/Samolioti3-logo.png"
const small1Logo = (small1LogoAsset as unknown as { src: string }).src
import small2BgAsset from "./assets/极限竞速-background.png"
const small2Bg = (small2BgAsset as unknown as { src: string }).src
import small2LogoAsset from "./assets/极限竞速-logo.png"
const small2Logo = (small2LogoAsset as unknown as { src: string }).src

import "./recommended-new-games.css"

/** 大特色游戏卡片数据 */
interface FeaturedGameItem {
  /** 游戏背景图（大场景图） */
  backgroundImage?: string
  /** 游戏 Logo 图 */
  logoImage?: string
  /** 游戏标题（底部 info row 标题） */
  title?: ReactNode
  /** 游戏分类/类型（底部 info row 分类） */
  category?: ReactNode
  /** 角标标签 */
  badgeText?: string
  /** 角标类型 */
  badgeType?: "Dot" | "Text" | "Longest text"
  /** 模糊渐变蒙版颜色（hex），如 "#24140B" */
  gradientColor?: string
  /** 模糊渐变 PNG 图片 */
  gradientImage?: string
  /** 内容区标签文字（如 "鸿蒙上新"） */
  contentTag?: string
  /** 内容区标题文字（如 "与星战制作人Matin对话"） */
  contentTitle?: string
  /** 内容区描述文字（如 "近期《星战银河冲突》..."） */
  contentDescription?: string
  /** 去玩按钮文案，默认 "去玩" */
  buttonText?: string
}

/** 小游戏卡片数据 */
interface SmallGameItem {
  /** 游戏背景图 */
  backgroundImage?: string
  /** 游戏 Logo 图 */
  logoImage?: string
  /** 游戏标题 */
  title?: ReactNode
  /** 游戏分类/类型 */
  category?: ReactNode
  /** 角标标签 */
  badgeText?: string
  /** 角标类型 */
  badgeType?: "Dot" | "Text" | "Longest text"
  /** 模糊渐变蒙版颜色（hex），如 "#24140B" */
  gradientColor?: string
  /** 模糊渐变 PNG 图片 */
  gradientImage?: string
  /** 去玩按钮文案，默认 "去玩" */
  buttonText?: string
  /** HM Symbol play icon 是否显示，默认 true */
  showPlayIcon?: boolean
}

interface RecommendedNewGamesProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** 区块标题 */
  标题?: ReactNode
  /** 区块描述 */
  描述?: ReactNode
  /** 右侧"更多"标签 */
  更多标签?: string
  /** 右侧箭头点击回调 */
  on更多点击?: () => void
  /** 大特色游戏卡片 */
  featuredGame?: FeaturedGameItem
  /** 小游戏卡片列表（最多 2 条） */
  游戏列表?: SmallGameItem[]
  /** 色彩模式 */
  色彩模式?: "dark" | "light"
}

const defaultFeatured: FeaturedGameItem = {
  backgroundImage: featuredBg,
  logoImage: featuredLogo,
  title: "星战：银河冲突",
  category: "动作 · 射击",
  contentTag: "鸿蒙上新",
  contentTitle: "与星战制作人Matin对话",
  contentDescription: "近期《星战银河冲突》制作人参与了鸿蒙游戏发展大会...",
  buttonText: "去玩",
}

const defaultSmallGames: SmallGameItem[] = [
  {
    backgroundImage: small2Bg,
    logoImage: small2Logo,
    title: "极限竞速",
    category: "体育 · 竞速",
    buttonText: "去玩",
    showPlayIcon: false,
  },
  {
    backgroundImage: small1Bg,
    logoImage: small1Logo,
    title: "Samolioti 3",
    category: "开放世界",
    buttonText: "去玩",
    showPlayIcon: true,
  },
]

function RecommendedNewGames({
  标题 = "新游情报局",
  描述 = "新游戏来临，火热预约尝鲜",
  更多标签 = "查看更多",
  on更多点击,
  featuredGame = defaultFeatured,
  游戏列表 = defaultSmallGames,
  色彩模式 = "dark",
  className,
  ...props
}: RecommendedNewGamesProps) {
  return (
    <section
      className={cn("recommended-new-games", className)}
      data-color-mode={色彩模式}
      aria-label={typeof 标题 === "string" ? 标题 : "Recommended new games"}
      {...props}
    >
      {/* 标题区 — 复用 SubHeader Component */}
      <SubHeader
        左侧类型="2line"
        右侧类型="text"
        right
        标题={typeof 标题 === "string" ? 标题 : "新游情报局"}
        副标题={typeof 描述 === "string" ? 描述 : "新游戏来临，火热预约尝鲜"}
        操作文本={更多标签}
        onAction={on更多点击}
        className="recommended-new-games__subheader"
      />

      {/* 上方大特色卡片 328×328 */}
      <article className="recommended-new-games__featured">
        {featuredGame.backgroundImage && (
          <img
            className="recommended-new-games__featured-bg"
            src={featuredGame.backgroundImage}
            alt=""
            aria-hidden="true"
          />
        )}
        {/* 模糊渐变：blur 层 + mask 控制透明度（底部模糊，顶部清晰） */}
        <div
          className="recommended-new-games__featured-gradient-blur"
          style={{
            WebkitMaskImage: `linear-gradient(0deg,
              rgba(0,0,0,1) 0%,
              rgba(0,0,0,0.8) 27%,
              rgba(0,0,0,0) 42%)`,
            maskImage: `linear-gradient(0deg,
              rgba(0,0,0,1) 0%,
              rgba(0,0,0,0.8) 27%,
              rgba(0,0,0,0) 42%)`,
          }}
        />
        <div className="recommended-new-games__featured-gradient-tint" />
        {/* 半透明暗色底栏 328×64 rgba(0,0,0,0.1) */}
        <div className="recommended-new-games__featured-bottom-bar" />

        {/* 角标 — 复用 Badge Component */}
        {featuredGame.badgeText ? (
          <Badge
            类型={featuredGame.badgeType ?? "Text"}
            count={featuredGame.badgeText}
            className="recommended-new-games__featured-badge"
          />
        ) : null}

        {/* 内容区：标签 + 标题 + 描述 — Pixso 容器 2 (304×63) */}
        {(featuredGame.contentTag || featuredGame.contentTitle || featuredGame.contentDescription) && (
          <div className="recommended-new-games__featured-content">
            {featuredGame.contentTag && (
              <span className="recommended-new-games__content-tag">
                {featuredGame.contentTag}
              </span>
            )}
            {featuredGame.contentTitle && (
              <span className="recommended-new-games__content-title">
                {featuredGame.contentTitle}
              </span>
            )}
            {featuredGame.contentDescription && (
              <span className="recommended-new-games__content-description">
                {featuredGame.contentDescription}
              </span>
            )}
          </div>
        )}

        {/* 底部 info row：Logo + 标题/分类 + 去玩按钮 — Pixso 容器 3 (304×40) */}
        <div className="recommended-new-games__featured-info">
          {featuredGame.logoImage && (
            <img
              className="recommended-new-games__featured-logo"
              src={featuredGame.logoImage}
              alt={typeof featuredGame.title === "string" ? featuredGame.title : ""}
            />
          )}
          <div className="recommended-new-games__featured-text">
            <span className="recommended-new-games__featured-title">
              {featuredGame.title}
            </span>
            <span className="recommended-new-games__featured-category">
              {featuredGame.category}
            </span>
          </div>
          <button
            type="button"
            className="recommended-new-games__play-btn"
            aria-label={featuredGame.buttonText ?? "去玩"}
          >
            {featuredGame.buttonText ?? "去玩"}
          </button>
        </div>
      </article>

      {/* 下方两张小卡片 160×248 */}
      <ListContainer className="recommended-new-games__small-grid">
        {游戏列表.slice(0, 2).map((game, index) => (
          <article
            className="pixso-list-item recommended-new-games__small"
            key={`${game.title ?? "game"}-${index}`}
          >
            {game.backgroundImage && (
              <img
                className="recommended-new-games__small-bg"
                src={game.backgroundImage}
                alt=""
                aria-hidden="true"
              />
            )}
            {/* 模糊渐变：blur 层 + mask 控制透明度（底部模糊，顶部清晰） */}
            <div
              className="recommended-new-games__small-gradient-blur"
              style={{
                WebkitMaskImage: `linear-gradient(0deg,
                  rgba(0,0,0,1) 0%,
                  rgba(0,0,0,0.8) 27%,
                  rgba(0,0,0,0) 42%)`,
                maskImage: `linear-gradient(0deg,
                  rgba(0,0,0,1) 0%,
                  rgba(0,0,0,0.8) 27%,
                  rgba(0,0,0,0) 42%)`,
              }}
            />
            {/* 角标 — 复用 Badge Component */}
            {game.badgeText ? (
              <Badge
                类型={game.badgeType ?? "Text"}
                count={game.badgeText}
                className="recommended-new-games__small-badge"
              />
            ) : null}
            {/* HM Symbol play icon — 复用 HMSymbolIcon Component */}
            {game.showPlayIcon && (
              <div className="recommended-new-games__play-icon-circle">
                <HMSymbolIcon
                  name="play_fill"
                  size={24}
                  className="recommended-new-games__play-icon"
                />
              </div>
            )}
            {game.logoImage && (
              <img
                className="recommended-new-games__small-logo"
                src={game.logoImage}
                alt={typeof game.title === "string" ? game.title : ""}
              />
            )}
            <div className="recommended-new-games__small-copy">
              <h4 className="recommended-new-games__small-title">
                {game.title}
              </h4>
              <p className="recommended-new-games__small-category">
                {game.category}
              </p>
            </div>
            <button
              type="button"
              className="recommended-new-games__play-btn recommended-new-games__play-btn--small"
              aria-label={game.buttonText ?? "去玩"}
            >
              {game.buttonText ?? "去玩"}
            </button>
          </article>
        ))}
      </ListContainer>
    </section>
  )
}

export { RecommendedNewGames }
export type { FeaturedGameItem, SmallGameItem, RecommendedNewGamesProps }
