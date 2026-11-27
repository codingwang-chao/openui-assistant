"use client";

/**
 * design-system 的 42 个 Block 的 OpenUI 绑定。
 *
 * 全部直接用 `src/registry/design-system/blocks/**` 的官方源码渲染，这里只做两件事：
 * 1. 把模型好写的英文 props 映射成 Block 原本的 props（有些 Block 的 props 是 Pixso 导出的中文名）；
 * 2. 外面包一层 `.ds-scope`，让 Block 只吃 design-system 的 Harmony token，不影响 HOS7 页面。
 *
 * 约定：图片一律是可选的 URL；没有真实图片就省略，让 Block 用自带占位图。
 * 所有 onClick 都不接，交互只保留 Block 自己的非受控状态（开关、选中）。
 *
 * 这些 Block 是按「360px 手机整屏」画的，宽度固定（328 或 360）。
 * 所以只适合当 AppShell 的直接子节点，不要塞进 Grid、Row 或 Card 里；
 * 需要并排的两列卡片请用 Block 自带的 TwoColumn / ImageCard 组合。
 */
import { defineComponent } from "@openuidev/react-lang";
import type { ReactNode } from "react";
import { z } from "zod";

import { ArtistSearchResultCard } from "@/registry/design-system/blocks/artist-search-result-card";
import { BigImageCard } from "@/registry/design-system/blocks/big-image-card";
import { BigImageCardTwoColumnNormal } from "@/registry/design-system/blocks/big-image-card-two-column-normal";
import { BigImageCardTwoColumnRating } from "@/registry/design-system/blocks/big-image-card-two-column-rating";
import { CommonServices } from "@/registry/design-system/blocks/common-services";
import { FeedbackCard as DsFeedbackCard } from "@/registry/design-system/blocks/feedback-card";
import { FilterChips as DsFilterChips } from "@/registry/design-system/blocks/filter-chips";
import { FilterComplete } from "@/registry/design-system/blocks/filter-complete";
import { FilterList as DsFilterList } from "@/registry/design-system/blocks/filter-list";
import { FloatingSheetSemiModal } from "@/registry/design-system/blocks/floating-sheet-semi-modal";
import { FloatingToggleFilter } from "@/registry/design-system/blocks/floating-toggle-filter";
import { IdentityCard } from "@/registry/design-system/blocks/identity-card";
import { List as DsList } from "@/registry/design-system/blocks/list";
import { MiniPlayer as DsMiniPlayer } from "@/registry/design-system/blocks/mini-player";
import { MovieGridCard } from "@/registry/design-system/blocks/movie-grid-card";
import { defaultGridCards as dsMovieGridDefaults } from "@/registry/design-system/blocks/movie-grid-card/movie-grid-card";
import musicCover1Asset from "@/registry/design-system/blocks/music-recommended/assets/music1.png";
import musicCover2Asset from "@/registry/design-system/blocks/music-recommended/assets/music2.png";
import musicCover3Asset from "@/registry/design-system/blocks/music-recommended/assets/music3.png";
import { MusicRecommended } from "@/registry/design-system/blocks/music-recommended";
import { MusicSearchCompletedResultList } from "@/registry/design-system/blocks/music-search-completed-result-list";
import { MusicSearchHistory } from "@/registry/design-system/blocks/music-search-history";
import { MusicSearchingResultList } from "@/registry/design-system/blocks/music-searching-result-list";
import { MyGameReview } from "@/registry/design-system/blocks/my-game-review";
import book2CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book2.png";
import book3CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book3.png";
import book4CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book4.png";
import book5CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book5.png";
import book6CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book6.png";
import book7CoverAsset from "@/registry/design-system/blocks/top-banner/assets/book7.png";
import gameStarBackgroundAsset from "@/registry/design-system/blocks/recommended-new-games/assets/星战-background.png";
import gameStarLogoAsset from "@/registry/design-system/blocks/recommended-new-games/assets/星战-logo.png";
import gameSamoliotiBackgroundAsset from "@/registry/design-system/blocks/recommended-new-games/assets/Samolioti3-background.png";
import gameSamoliotiLogoAsset from "@/registry/design-system/blocks/recommended-new-games/assets/Samolioti3-logo.png";
import gameSpeedBackgroundAsset from "@/registry/design-system/blocks/recommended-new-games/assets/极限竞速-background.png";
import gameSpeedLogoAsset from "@/registry/design-system/blocks/recommended-new-games/assets/极限竞速-logo.png";
import movie1Asset from "@/registry/design-system/blocks/today-movie-list/assets/movie1.png";
import movie2Asset from "@/registry/design-system/blocks/today-movie-list/assets/movie2.png";
import movie3Asset from "@/registry/design-system/blocks/today-movie-list/assets/movie3.png";
import { MyMovieReview } from "@/registry/design-system/blocks/my-movie-review";
import { NewBookPreview } from "@/registry/design-system/blocks/new-book-preview";
import { PlaylistSectionCard } from "@/registry/design-system/blocks/playlist-section-card";
import { QuickEntryCard as DsQuickEntryCard } from "@/registry/design-system/blocks/quick-entry-card";
import { RankingCategories as DsRankingCategories } from "@/registry/design-system/blocks/ranking-categories";
import { RankingChipsTabPhone } from "@/registry/design-system/blocks/ranking-chipstab-phone";
import { RankingHotlistTopbanner } from "@/registry/design-system/blocks/ranking-hotlist-topbanner";
import { MainChart03 } from "@/registry/design-system/blocks/ranking-list/ranking-list";
import { RankingTopbanner } from "@/registry/design-system/blocks/ranking-topbanner";
import { RatingCard as DsRatingCard } from "@/registry/design-system/blocks/rating-card";
import { RatingCardDetailed } from "@/registry/design-system/blocks/rating-card-detailed";
import { RecentlyWatchingGridCard } from "@/registry/design-system/blocks/recently-watching-grid-card";
import { RecommendedNewBooks } from "@/registry/design-system/blocks/recommended-new-books";
import { RecommendedNewGames } from "@/registry/design-system/blocks/recommended-new-games";
import { ScrollList } from "@/registry/design-system/blocks/scroll-list";
import { ServiceListCard as DsServiceListCard } from "@/registry/design-system/blocks/service-list-card";
import { ThreeColumnLayout } from "@/registry/design-system/blocks/three-column-layout/three-column-layout";
import { TodayMovieList } from "@/registry/design-system/blocks/today-movie-list";
import { TopBanner } from "@/registry/design-system/blocks/top-banner";
import { TopBanner2 } from "@/registry/design-system/blocks/top-banner-2";
import { TopSongs as DsTopSongs } from "@/registry/design-system/blocks/top-songs";
import { TwoColumnLayout } from "@/registry/design-system/blocks/two-column-layout";
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon";
import { hmSymbolGlyphs } from "@/registry/design-system/components/HMSymbolIcon/hmsymbol-icon.constants";

import "./ds.css";

/**
 * Block 的容器：接管 design-system 的 Harmony token 与字体。
 * - bleed：根节点本身是 360px 宽的整屏区块，用负边距抵消 AppShell 的 16px 页边距。
 * - center：宽度不到 360 但比 328 略宽的，在整屏里居中。
 * - fit：原稿是页面里的一小块（窄卡片或固定 450+ 高度），拉满内容宽度并让高度跟随数据。
 * - sheet：半模态，需要一块有高度的定位舞台。
 * - scaled：原稿按 656px 画的，缩到手机宽度。
 */
function DsBlock({
  children,
  bleed,
  center,
  fit,
  sheet,
  scaled,
  dark,
  noChrome,
  sticky,
}: {
  children: ReactNode;
  bleed?: boolean;
  center?: boolean;
  fit?: boolean;
  sheet?: boolean;
  scaled?: boolean;
  dark?: boolean;
  noChrome?: boolean;
  sticky?: boolean;
}) {
  const className = [
    "ds-scope",
    "ds-block",
    bleed ? "ds-block--bleed" : "",
    center ? "ds-block--center" : "",
    fit ? "ds-block--fit" : "",
    sheet ? "ds-block--sheet" : "",
    scaled ? "ds-block--scaled" : "",
    dark ? "ds-block--dark" : "",
    noChrome ? "ds-block--nochrome" : "",
    sticky ? "ds-block--sticky" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={className}>{children}</div>;
}

/**
 * 只在图标名确实存在于 HM Symbol 字体里时才渲染。
 * 否则 HMSymbolIcon 会把名字当普通文字画出来（例如 "cloud"）。
 */
function hasHmIcon(name?: string): name is keyof typeof hmSymbolGlyphs {
  return Boolean(name && name in hmSymbolGlyphs);
}

function hmIcon(name: string | undefined, size: number) {
  return hasHmIcon(name) ? <HMSymbolIcon name={name} size={size} /> : null;
}

const image = z.string().optional().describe("图片 URL；没有真实图片就省略，用组件自带占位。");
const theme = z.enum(["light", "dark"]).optional().describe("浅色或深色；这几个区块原稿默认深色。");

/** 取 Next/Turbopack 静态图片的最终 URL，避免每个常量重复写一遍断言。 */
function assetSrc(asset: unknown) {
  return (asset as unknown as { src: string }).src;
}

/**
 * MusicRecommend 的默认封面。原稿用这三张演示图，模型不传 cover 时按顺序回退，
 * 否则卡片会只剩一块深灰色空矩形。
 */
const dsMusicCovers = [musicCover1Asset, musicCover2Asset, musicCover3Asset].map(assetSrc);

/** BookPreview 原稿的默认书封（book2/3/4），模型没传封面时按顺序回退。 */
const dsBookPreviewCovers = [book2CoverAsset, book3CoverAsset, book4CoverAsset].map(assetSrc);

/** NewBooks 原稿的默认书封（book5/6/7）。 */
const dsNewBooksCovers = [book5CoverAsset, book6CoverAsset, book7CoverAsset].map(assetSrc);

/** TodayMovies / RecentGrid 原稿的默认影片封面。 */
const dsMovieCovers = [movie1Asset, movie2Asset, movie3Asset].map(assetSrc);

/** NewGames 原稿的默认大卡与两张小卡背景/Logo。 */
const dsGameDefaults = {
  featured: { background: assetSrc(gameStarBackgroundAsset), logo: assetSrc(gameStarLogoAsset) },
  small: [
    { background: assetSrc(gameSpeedBackgroundAsset), logo: assetSrc(gameSpeedLogoAsset) },
    { background: assetSrc(gameSamoliotiBackgroundAsset), logo: assetSrc(gameSamoliotiLogoAsset) },
  ],
};

/* ------------------------------------------------------------------ 内容卡片 */

export const FeatureImageCard = defineComponent({
  name: "FeatureImageCard",
  description: "大图推荐卡：整张卡片是一张图，底部叠标题、推荐语和地点信息。适合单个重点推荐。",
  props: z.object({
    title: z.string().describe("卡片主标题。"),
    image,
    comment: z.string().optional().describe("推荐语或副标题。"),
    placeName: z.string().optional().describe("地点名称，例如 \"圣家堂\"。"),
    placeCount: z.number().optional().describe("地点数量。"),
    background: z.string().optional().describe("卡片背景色，例如 \"#735631\"。"),
  }),
  component: ({ props }) => (
    <DsBlock>
      <BigImageCard
        图片={props.image}
        标题={props.title}
        推荐语={props.comment}
        地点名={props.placeName}
        地点数={props.placeCount}
        卡片背景色={props.background}
      />
    </DsBlock>
  ),
});

export const ImageCard = defineComponent({
  name: "ImageCard",
  description: "两列网格里的普通图文卡（160×213）：封面、分类标签、最多两行标题。两张并排用 Row 或 TwoColumn。",
  props: z.object({
    title: z.string(),
    image,
    tag: z.string().optional().describe("分类标签，例如 \"建筑\"。"),
  }),
  component: ({ props }) => (
    <DsBlock>
      <BigImageCardTwoColumnNormal 图片={props.image} 标题={props.title} 分类标签={props.tag} />
    </DsBlock>
  ),
});

export const ImageCardRating = defineComponent({
  name: "ImageCardRating",
  description: "两列网格里的评分图文卡（146×200）：封面、标题、评分、距离。适合餐厅或景点。",
  props: z.object({
    title: z.string(),
    image,
    rating: z.string().optional().describe("评分，例如 \"4.8\"。"),
    distance: z.string().optional().describe("距离文案，例如 \"1.2km\"。"),
    background: z.string().optional().describe("卡片背景色。"),
  }),
  component: ({ props }) => (
    <DsBlock>
      <BigImageCardTwoColumnRating
        图片={props.image}
        标题={props.title}
        评分={props.rating}
        距离={props.distance}
        卡片背景色={props.background}
      />
    </DsBlock>
  ),
});

export const ServiceGrid = defineComponent({
  name: "ServiceGrid",
  description: "常用服务宫格：4 列图标加文字，最后一项通常是「更多」。适合首页快捷入口。",
  props: z.object({
    items: z
      .array(z.string())
      .describe("服务名称列表，例如 [\"缴费\", \"出行\", \"挂号\", \"更多\"]；最多 8 项。"),
  }),
  component: ({ props }) => (
    <DsBlock fit>
      <CommonServices services={props.items.map((label, index) => ({ id: `s${index}`, label }))} />
    </DsBlock>
  ),
});

export const QuickEntryCard = defineComponent({
  name: "QuickEntryCard",
  description: "横向可滚动的快捷入口条：圆形图标、名称和可选右上角数量。",
  props: z.object({
    items: z.array(
      z.object({
        label: z.string().describe("入口名称。"),
        icon: z.string().optional().describe("HM Symbol 图标名，例如 \"heart\"。"),
        count: z.string().optional().describe("右上角数量，例如 \"3\"。"),
      }),
    ),
  }),
  component: ({ props }) => (
    <DsBlock>
      <DsQuickEntryCard
        items={props.items.map((item) => ({
          label: item.label,
          count: item.count,
          icon: hmIcon(item.icon, 28),
        }))}
      />
    </DsBlock>
  ),
});

export const ServiceListCard = defineComponent({
  name: "ServiceListCard",
  description: "带图标和右侧文字的服务列表卡，每行可以带红点。适合「我的服务」类入口。",
  props: z.object({
    items: z.array(
      z.object({
        label: z.string(),
        icon: z.string().optional().describe("HM Symbol 图标名。"),
        rightText: z.string().optional().describe("右侧说明文字。"),
        badge: z.boolean().optional().describe("名称后是否显示红点。"),
      }),
    ),
  }),
  component: ({ props }) => (
    <DsBlock>
      <DsServiceListCard
        items={props.items.map((item, index) => ({
          id: `s${index}`,
          label: item.label,
          icon: hmIcon(item.icon, 24),
          rightText: item.rightText,
          hasBadge: item.badge,
        }))}
      />
    </DsBlock>
  ),
});

export const ProfileCard = defineComponent({
  name: "ProfileCard",
  description: "个人名片：圆形首字母头像、用户名和一句副标题。",
  props: z.object({
    name: z.string(),
    subtitle: z.string().optional(),
    initial: z.string().optional().describe("头像上的首字母，省略时取名字首字。"),
  }),
  component: ({ props }) => (
    <DsBlock>
      <IdentityCard
        avatarInitial={props.initial ?? props.name.slice(0, 1)}
        username={props.name}
        subtitle={props.subtitle}
      />
    </DsBlock>
  ),
});

export const FeedbackCard = defineComponent({
  name: "FeedbackCard",
  description: "反馈邀请卡：标题、说明和插画，右上角有关闭按钮。适合问卷或评分入口。",
  props: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
  component: ({ props }) => (
    <DsBlock>
      <DsFeedbackCard title={props.title} description={props.description} />
    </DsBlock>
  ),
});

/* ------------------------------------------------------------------ 筛选与表单 */

export const FilterChips = defineComponent({
  name: "FilterChips",
  description: "筛选 chip 组：每行一组标签，可指定当前选中的标签。适合内容列表顶部。",
  props: z.object({
    rows: z.array(
      z.object({
        label: z.string().describe("这一组的名称，例如 \"类型\"。"),
        options: z.array(z.string()).describe("标签列表。"),
        active: z.string().optional().describe("默认选中的标签文案。"),
      }),
    ),
  }),
  component: ({ props }) => (
    <DsBlock bleed dark>
      <DsFilterChips
        filters={props.rows.map((row, rowIndex) => ({
          id: `r${rowIndex}`,
          label: row.label,
          options: row.options.map((option, optionIndex) => ({
            id: `o${rowIndex}-${optionIndex}`,
            label: option,
            active: option === row.active,
          })),
        }))}
      />
    </DsBlock>
  ),
});

export const FilterSummary = defineComponent({
  name: "FilterSummary",
  description: "一行筛选结果摘要：当前选中的标签用分隔符连起来，右侧是展开图标。",
  props: z.object({
    labels: z.array(z.string()).describe("当前选中的筛选标签。"),
    separator: z.string().optional().describe("标签之间的分隔符，默认 \" / \"。"),
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <FilterComplete labels={props.labels} separator={props.separator} />
    </DsBlock>
  ),
});

export const FilterList = defineComponent({
  name: "FilterList",
  description: "筛选结果列表：每行一个头像加标题，行之间自动分隔。适合选人、选分类。",
  props: z.object({
    items: z.array(
      z.object({
        title: z.string(),
        avatar: image,
        divider: z.boolean().optional().describe("是否显示底部分隔线，默认显示。"),
      }),
    ),
  }),
  component: ({ props }) => (
    <DsBlock>
      <DsFilterList
        items={props.items.map((item) => ({
          title: item.title,
          avatarSrc: item.avatar,
          showDivider: item.divider,
        }))}
      />
    </DsBlock>
  ),
});

export const SemiModalSheet = defineComponent({
  name: "SemiModalSheet",
  description:
    "半模态底部抽屉：圆角、可拖拽高度、底部贴边。variant 决定自带内容（浏览、结果、详情、设置列表）。",
  props: z.object({
    variant: z.enum(["browse", "results", "detail", "list"]).optional().describe("抽屉内容类型。"),
    title: z.string().optional().describe("抽屉标题。"),
    showClose: z.boolean().optional().describe("是否显示关闭按钮。"),
  }),
  component: ({ props }) => (
    <DsBlock sheet>
      <FloatingSheetSemiModal
        variant={props.variant}
        title={props.title}
        showClose={props.showClose}
      />
    </DsBlock>
  ),
});

export const FilterToggles = defineComponent({
  name: "FilterToggles",
  description: "悬浮的胶囊筛选条：多行标签，每行单选，带毛玻璃材质。适合叠在图片或列表上方。",
  props: z.object({
    rows: z.array(
      z.object({
        items: z.array(z.string()),
        activeIndex: z.number().optional().describe("这一行默认选中的下标，从 0 开始。"),
      }),
    ),
    transparency: z.enum(["弱", "标准", "强"]).optional().describe("毛玻璃通透度。"),
  }),
  component: ({ props }) => (
    <DsBlock>
      <FloatingToggleFilter 通透度={props.transparency} rows={props.rows} />
    </DsBlock>
  ),
});

export const SettingsList = defineComponent({
  name: "SettingsList",
  description:
    "设置/菜单列表：支持开关、跳转箭头、右侧文字、单选、勾选。grouped 带分区标题和脚注，card 是普通卡片，dropdown 是下拉面板样式。",
  props: z.object({
    items: z.array(
      z.object({
        title: z.string(),
        value: z.string().optional().describe("右侧文字。"),
        type: z
          .enum(["switch", "navigate", "dropdown", "text", "expand", "radio", "checkbox", "none"])
          .optional()
          .describe("右侧控件类型，默认 text。"),
        icon: z.string().optional().describe("左侧 HM Symbol 图标名。"),
        on: z.boolean().optional().describe("开关或勾选的初始状态。"),
      }),
    ),
    variant: z.enum(["card", "dropdown", "grouped"]).optional().describe("外观，默认 card。"),
    subtitle: z.string().optional().describe("grouped 变体的分区标题。"),
    footnote: z.string().optional().describe("grouped 变体的脚注。"),
  }),
  component: ({ props }) => (
    <DsBlock>
      <DsList
        variant={props.variant}
        subtitle={props.subtitle}
        footnote={props.footnote}
        items={props.items.map((item, index) => ({
          key: `i${index}`,
          title: item.title,
          value: item.value,
          type: item.type ?? "text",
          left: hasHmIcon(item.icon) ? "24dp_ic" : undefined,
          leftIconName: hasHmIcon(item.icon) ? item.icon : undefined,
          defaultSelected: item.on ? "ON" : "OFF",
        }))}
      />
    </DsBlock>
  ),
});

/* ------------------------------------------------------------------ 音乐与媒体 */

export const MiniPlayer = defineComponent({
  name: "MiniPlayer",
  description: "迷你播放器：毛玻璃条，封面、标题、歌手和播放/下一首/列表按钮；ranking 变体是排名卡。",
  props: z.object({
    title: z.string(),
    artist: z.string().optional().describe("player 变体的歌手名。"),
    cover: image,
    rank: z.number().optional().describe("ranking 变体的排名序号。"),
    subtitle: z.string().optional().describe("ranking 变体的作者或副标题。"),
    playing: z.boolean().optional().describe("ranking 变体是否显示播放中标记。"),
    size: z.enum(["compact", "large"]).optional().describe("player 变体的高度。"),
    variant: z.enum(["player", "ranking"]).optional().describe("默认 player。"),
  }),
  component: ({ props }) => (
    <DsBlock bleed center sticky>
      <DsMiniPlayer
        variant={props.variant}
        title={props.title}
        artist={props.artist}
        coverImage={props.cover}
        排名={props.rank}
        副标题={props.subtitle}
        播放中={props.playing}
        size={props.size}
      />
    </DsBlock>
  ),
});

export const MovieGrid = defineComponent({
  name: "MovieGrid",
  description: "影片网格：三列海报，带评分角标和可选 VIP 标记。适合影视首页。",
  props: z.object({
    items: z.array(
      z.object({
        title: z.string(),
        rating: z.string().describe("评分，例如 \"8.6\"。"),
        cover: image,
        vip: z.boolean().optional(),
      }),
    ),
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <MovieGridCard
        items={props.items.map((item, index) => ({
          id: `m${index}`,
          title: item.title,
          rating: item.rating,
          vip: item.vip,
          // 没有封面时退回组件自带的演示封面，避免渲染空 src 触发 404。
          cover: item.cover ?? dsMovieGridDefaults[index % dsMovieGridDefaults.length].cover,
        }))}
      />
    </DsBlock>
  ),
});

export const MusicRecommend = defineComponent({
  name: "MusicRecommend",
  description: "音乐推荐横滑卡：每张卡是封面、标题和热度。原稿是深色背景。",
  props: z.object({
    title: z.string().optional().describe("区块标题，默认是推荐。"),
    items: z.array(
      z.object({
        title: z.string(),
        popularity: z.string().optional().describe("热度文案，例如 \"12.3 万\"。"),
        cover: image,
      }),
    ),
    theme,
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <MusicRecommended
        标题={props.title}
        推荐列表={props.items.map((item, index) => ({
          封面图: item.cover ?? dsMusicCovers[index % dsMusicCovers.length],
          标题: item.title,
          热度: item.popularity,
        }))}
        色彩模式={props.theme}
      />
    </DsBlock>
  ),
});

export const MusicResultList = defineComponent({
  name: "MusicResultList",
  description: "歌曲列表：歌名、歌手专辑、会员和音质标签、下载状态，带「播放全部」。适合「猜你喜欢」或搜索结果，行数跟着数据走。",
  props: z.object({
    title: z.string().optional().describe("列表标题。"),
    items: z.array(
      z.object({
        title: z.string(),
        artistAlbum: z.string().optional().describe("歌手和专辑。"),
        vipTag: z
          .string()
          .optional()
          .describe("会员标记，只放 \"VIP\" 这类 2 到 3 个字，原稿按 24px 宽排版。"),
        tag: z.string().optional().describe("音质或类型标签，例如 \"臻品音质\"、\"Hi-Res\"。"),
        downloaded: z.boolean().optional(),
        moreText: z.string().optional().describe("展开更多版本的文案。"),
        expanded: z.boolean().optional(),
      }),
    ),
    showPlayAll: z.boolean().optional().describe("是否显示播放全部。"),
  }),
  component: ({ props }) => (
    <DsBlock fit>
      <MusicSearchCompletedResultList
        标题={props.title}
        显示播放全部={props.showPlayAll}
        结果列表={props.items.map((item) => ({
          歌名: item.title,
          歌手专辑: item.artistAlbum,
          VIP标签: item.vipTag,
          类型标签: item.tag,
          已下载: item.downloaded,
          展开版本文案: item.moreText,
          展开: item.expanded,
        }))}
      />
    </DsBlock>
  ),
});

export const MusicHistory = defineComponent({
  name: "MusicHistory",
  description: "搜索历史：一行标题加清除按钮，下面是标签列表。",
  props: z.object({
    title: z.string().optional().describe("默认「搜索历史」。"),
    items: z.array(z.string()).describe("历史记录标签。"),
    showTitle: z.boolean().optional(),
    showExpand: z.boolean().optional(),
  }),
  component: ({ props }) => (
    <DsBlock>
      <MusicSearchHistory
        标题={props.title}
        历史记录={props.items.map((label, index) => ({ id: `h${index}`, label }))}
        显示标题={props.showTitle}
        显示展开={props.showExpand}
      />
    </DsBlock>
  ),
});

export const MusicSuggestList = defineComponent({
  name: "MusicSuggestList",
  description: "歌曲列表：歌名、歌手、副标题和音效标签。适合「猜你喜欢」「最近播放」这类连续列表，行数跟着数据走。",
  props: z.object({
    items: z.array(
      z.object({
        title: z.string(),
        artist: z.string().optional(),
        subtitle: z.string().optional(),
        vipTag: z.string().optional(),
        soundTag: z.string().optional().describe("音效标签，例如 \"臻品音质\"。"),
      }),
    ),
  }),
  component: ({ props }) => (
    <DsBlock bleed fit>
      <MusicSearchingResultList
        结果列表={props.items.map((item) => ({
          歌名: item.title,
          歌手: item.artist,
          副标题: item.subtitle,
          VIP标签: item.vipTag,
          音效标签: item.soundTag,
        }))}
      />
    </DsBlock>
  ),
});

/* ------------------------------------------------------------------ 影游书评 */

export const GameReview = defineComponent({
  name: "GameReview",
  description: "我的游戏列表：横滑的游戏卡，带分类标签、更新日期、封面和操作按钮。深色背景。",
  props: z.object({
    title: z.string().optional().describe("区块标题。"),
    items: z.array(
      z.object({
        name: z.string().describe("游戏名或活动标题。"),
        category: z.string().optional().describe("分类标签，例如 \"大版本更新\"。"),
        action: z.string().optional().describe("右上操作文案，例如 \"查看\"。"),
        date: z.string().optional(),
        cover: image,
        button: z.string().optional().describe("左下按钮文案，例如 \"去圈子\"。"),
        link: z.string().optional().describe("底部链接文案。"),
      }),
    ),
    subtitle: z.string().optional().describe("区块副标题。"),
    showArrow: z.boolean().optional().describe("是否显示右侧箭头。"),
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <MyGameReview
        标题={props.title}
        副标题={props.subtitle}
        显示箭头={props.showArrow}
        游戏列表={props.items.map((item) => ({
          名称: item.name,
          分类标签: item.category,
          头部操作: item.action,
          日期: item.date,
          封面图: item.cover,
          左下按钮: item.button,
          底部链接文案: item.link,
        }))}
      />
    </DsBlock>
  ),
});

export const MovieReview = defineComponent({
  name: "MovieReview",
  description: "我的影视列表：横滑的影片卡，带标题、描述和追看标签。深色背景。",
  props: z.object({
    title: z.string().optional(),
    items: z.array(
      z.object({
        title: z.string(),
        description: z.string().optional(),
        cover: image,
        badge: z.string().optional().describe("追看标签，例如 \"更新至 12 集\"。"),
      }),
    ),
    actionText: z.string().optional().describe("右侧操作文案。"),
    theme,
  }),
  component: ({ props }) => (
    <DsBlock bleed dark>
      <MyMovieReview
        标题={props.title}
        操作文本={props.actionText}
        影片列表={props.items.map((item) => ({
          标题: item.title,
          描述: item.description,
          封面图: item.cover,
          追看标签: item.badge,
        }))}
        色彩模式={props.theme}
      />
    </DsBlock>
  ),
});

export const BookPreview = defineComponent({
  name: "BookPreview",
  description: "新书预览：一行标题加「更多」，下面是横滑书封。",
  props: z.object({
    title: z.string().optional(),
    items: z.array(z.object({ title: z.string(), cover: image })),
    moreText: z.string().optional(),
  }),
  component: ({ props }) => (
    <DsBlock dark>
      <NewBookPreview
        标题={props.title}
        更多文本={props.moreText}
        书籍列表={props.items.map((item, index) => ({
          title: item.title,
          coverImage: item.cover ?? dsBookPreviewCovers[index % dsBookPreviewCovers.length],
        }))}
      />
    </DsBlock>
  ),
});

export const PlaylistCard = defineComponent({
  name: "PlaylistCard",
  description: "歌单卡：自建和收藏数量，下面是横滑歌单（封面、名称、歌曲数）。",
  props: z.object({
    items: z.array(
      z.object({
        title: z.string(),
        trackCount: z.string().describe("歌曲数，例如 \"32 首\"。"),
        cover: image,
        color: z.string().optional().describe("没有封面时的占位色。"),
      }),
    ),
    selfCount: z.number().optional().describe("自建歌单数量。"),
    favCount: z.number().optional().describe("收藏歌单数量。"),
  }),
  component: ({ props }) => (
    <DsBlock>
      <PlaylistSectionCard
        selfCount={props.selfCount}
        favCount={props.favCount}
        items={props.items.map((item) => ({
          title: item.title,
          trackCount: item.trackCount,
          coverImage: item.cover,
          coverColor: item.color,
        }))}
      />
    </DsBlock>
  ),
});

export const RatingCard = defineComponent({
  name: "RatingCard",
  description: "评分卡：一个很大的分数加评分人数。",
  props: z.object({
    score: z.number().describe("评分，例如 4.5。"),
    count: z.number().optional().describe("评分人数。"),
    suffix: z.string().optional().describe("人数后缀，默认「人评分」。"),
  }),
  component: ({ props }) => (
    <DsBlock>
      <DsRatingCard 评分={props.score} 评分人数={props.count} 人数后缀={props.suffix} />
    </DsBlock>
  ),
});

export const ReviewCard = defineComponent({
  name: "ReviewCard",
  description: "一条用户长评：头像、用户名、星级、精选徽章、正文、最多三张图、日期。",
  props: z.object({
    user: z.string().describe("用户名。"),
    score: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).describe("1 到 5 星。"),
    content: z.string().describe("评论正文。"),
    avatar: image,
    scoreText: z.string().optional().describe("评分描述，例如 \"非常推荐\"。"),
    featured: z.boolean().optional().describe("是否显示精选徽章。"),
    source: z.string().optional().describe("来源，例如 \"来自 Mate 60\"。"),
    images: z.array(z.string()).optional().describe("最多三张配图 URL。"),
    date: z.string().optional(),
  }),
  component: ({ props }) => (
    <DsBlock>
      <RatingCardDetailed
        用户名={props.user}
        头像={props.avatar}
        评分={props.score}
        评分描述={props.scoreText}
        精选={props.featured}
        来源={props.source}
        评论内容={props.content}
        图片列表={props.images}
        日期={props.date}
      />
    </DsBlock>
  ),
});

/* ------------------------------------------------------------------ 榜单 */

export const RankCategories = defineComponent({
  name: "RankCategories",
  description:
    "榜单分类侧栏：74px 宽的竖排标签列（不是横向筛选行）。原稿贴在榜单列表左侧，只适合和窄内容并排；RankingList 是整屏宽 360 的区块，不能和它并排。横向分类请用 RankTabs 或 FilterChips。",
  props: z.object({
    items: z.array(z.object({ label: z.string(), active: z.boolean().optional() })),
  }),
  component: ({ props }) => (
    <DsBlock>
      <DsRankingCategories
        categories={props.items.map((item) => ({ 标签: item.label, 激活: item.active }))}
      />
    </DsBlock>
  ),
});

export const RankTabs = defineComponent({
  name: "RankTabs",
  description: "榜单页签：横向 chips，可带数值，默认激活第一项。",
  props: z.object({
    items: z.array(z.object({ label: z.string(), count: z.string().optional() })),
    active: z.number().optional().describe("默认激活的下标，从 0 开始。"),
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <RankingChipsTabPhone
        chipsTabItems={props.items.map((item, index) => ({
          key: `t${index}`,
          label: item.label,
          numValue: item.count,
        }))}
        chipsTabDefaultActiveKey={`t${props.active ?? 0}`}
      />
    </DsBlock>
  ),
});

export const HotlistBanner = defineComponent({
  name: "HotlistBanner",
  description: "热榜头图：大标题、英文标签、描述和背景照片，底部是弧形裁剪。适合榜单页顶部。",
  props: z.object({
    title: z.string().describe("主标题大字，例如 \"热播榜\"。"),
    label: z.string().optional().describe("顶部标签，例如 \"HOT LIST\"。"),
    description: z.string().optional(),
    image: image,
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <RankingHotlistTopbanner
        主标题={props.title}
        标签={props.label}
        描述={props.description}
        头图={props.image}
      />
    </DsBlock>
  ),
});

export const RankingList = defineComponent({
  name: "RankingList",
  description: "榜单列表：每行排名、封面、标题、演员和「年份·类型」。深色背景，需要整屏宽度。",
  props: z.object({
    items: z.array(
      z.object({
        title: z.string(),
        rank: z.number().optional(),
        cover: image,
        actor: z.string().optional(),
        meta: z.string().optional().describe("年份和类型，例如 \"2025 · 剧情\"。"),
      }),
    ),
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <MainChart03
        items={props.items.map((item) => ({
          排名: item.rank,
          封面图: item.cover,
          标题: item.title,
          演员: item.actor,
          年份类型: item.meta,
        }))}
      />
    </DsBlock>
  ),
});

export const RankingBanner = defineComponent({
  name: "RankingBanner",
  description: "排行榜头图：金色主标题和描述，带页面标题和返回按钮。适合榜单页顶部。",
  props: z.object({
    title: z.string().describe("插图主标题，例如 \"综合排行榜\"。"),
    description: z.string().optional(),
    pageTitle: z.string().optional().describe("导航栏标题。"),
    pageSubtitle: z.string().optional(),
    image: image,
  }),
  component: ({ props }) => (
    <DsBlock bleed noChrome>
      <RankingTopbanner
        主标题={props.title}
        描述={props.description}
        页面标题={props.pageTitle}
        页面副标题={props.pageSubtitle}
        头图={props.image}
      />
    </DsBlock>
  ),
});

/* ------------------------------------------------------------------ 推荐区块 */

export const RecentGrid = defineComponent({
  name: "RecentGrid",
  description: "最近在看的 2 列网格：封面、副标题和角标，带「更多」。深色卡片。",
  props: z.object({
    title: z.string().optional().describe("默认「最近在看」。"),
    items: z.array(
      z.object({
        subtitle: z.string().describe("副标题，例如 \"第三集\"。"),
        image,
        badge: z.string().optional().describe("角标，例如 \"8.5\"。"),
      }),
    ),
    moreText: z.string().optional(),
  }),
  component: ({ props }) => (
    <DsBlock bleed center>
      <RecentlyWatchingGridCard
        title={props.title}
        moreText={props.moreText}
        items={props.items.map((item, index) => ({
          subtitle: item.subtitle,
          image: item.image ?? dsMovieCovers[index % dsMovieCovers.length],
          badgeText: item.badge,
        }))}
      />
    </DsBlock>
  ),
});

export const NewBooks = defineComponent({
  name: "NewBooks",
  description: "新书推荐：标题、描述和横滑书单，每本书有作者、评分、分类和热度。深色背景。",
  props: z.object({
    title: z.string().optional(),
    items: z.array(
      z.object({
        title: z.string(),
        author: z.string().optional(),
        rating: z.string().optional(),
        category: z.string().optional(),
        popularity: z.string().optional(),
        cover: image,
      }),
    ),
    description: z.string().optional(),
    moreLabel: z.string().optional(),
    theme,
  }),
  component: ({ props }) => (
    <DsBlock dark>
      <RecommendedNewBooks
        标题={props.title}
        描述={props.description}
        更多标签={props.moreLabel}
        书籍列表={props.items.map((item, index) => ({
          title: item.title,
          author: item.author,
          rating: item.rating,
          category: item.category,
          popularity: item.popularity,
          coverImage: item.cover ?? dsNewBooksCovers[index % dsNewBooksCovers.length],
        }))}
        色彩模式={props.theme}
      />
    </DsBlock>
  ),
});

export const NewGames = defineComponent({
  name: "NewGames",
  description: "新游推荐：一张 328×328 的大特色卡加最多两张小游戏卡，带角标和「去玩」。深色背景。",
  props: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    moreLabel: z.string().optional(),
    featured: z
      .object({
        title: z.string(),
        category: z.string().optional(),
        background: image,
        logo: image,
        badge: z.string().optional(),
        gradient: z.string().optional().describe("渐变蒙版颜色，例如 \"#24140B\"。"),
        contentTitle: z.string().optional(),
        contentDescription: z.string().optional(),
      })
      .optional(),
    items: z
      .array(
        z.object({
          title: z.string(),
          category: z.string().optional(),
          background: image,
          logo: image,
          badge: z.string().optional(),
          button: z.string().optional().describe("按钮文案，默认「去玩」。"),
        }),
      )
      .optional(),
    theme,
  }),
  component: ({ props }) => (
    <DsBlock dark>
      <RecommendedNewGames
        标题={props.title}
        描述={props.description}
        更多标签={props.moreLabel}
        featuredGame={
          props.featured
            ? {
                title: props.featured.title,
                category: props.featured.category,
                backgroundImage: props.featured.background ?? dsGameDefaults.featured.background,
                logoImage: props.featured.logo ?? dsGameDefaults.featured.logo,
                badgeText: props.featured.badge,
                gradientColor: props.featured.gradient,
                contentTitle: props.featured.contentTitle,
                contentDescription: props.featured.contentDescription,
              }
            : undefined
        }
        游戏列表={props.items?.map((item, index) => ({
          title: item.title,
          category: item.category,
          backgroundImage:
            item.background ?? dsGameDefaults.small[index % dsGameDefaults.small.length].background,
          logoImage: item.logo ?? dsGameDefaults.small[index % dsGameDefaults.small.length].logo,
          badgeText: item.badge,
          buttonText: item.button,
        }))}
        色彩模式={props.theme}
      />
    </DsBlock>
  ),
});

export const IndexList = defineComponent({
  name: "IndexList",
  description: "带字母索引的联系人/城市列表：每行头像加标题，右侧是 A–Z 索引条。",
  props: z.object({
    items: z.array(z.object({ title: z.string(), avatar: image })),
    type: z.enum(["port", "land"]).optional().describe("索引条样式，默认 port。"),
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <ScrollList
        items={props.items.map((item) => ({
          title: item.title,
          avatarSrc: item.avatar,
        }))}
        类型={props.type}
      />
    </DsBlock>
  ),
});

export const ThreeColumn = defineComponent({
  name: "ThreeColumn",
  description: "三列内容卡：固定三张，每张有封面、标题、来源和点赞数，右上可标视频。",
  props: z.object({
    title: z.string().describe("区块标题。"),
    items: z.array(
      z.object({
        title: z.string(),
        image,
        source: z.string().optional(),
        author: z.string().optional(),
        likes: z.string().optional(),
        video: z.boolean().optional(),
      }),
    ),
    sourceName: z.string().optional().describe("标题旁的来源平台名。"),
    sourceIcon: image,
  }),
  component: ({ props }) => (
    <DsBlock>
      <ThreeColumnLayout
        标题={props.title}
        来源名称={props.sourceName}
        来源图标={props.sourceIcon}
        卡片列表={props.items.map((item) => ({
          标题: item.title,
          图片: item.image,
          来源: item.source,
          作者: item.author,
          点赞数: item.likes,
          是否视频: item.video,
        }))}
      />
    </DsBlock>
  ),
});

export const TodayMovies = defineComponent({
  name: "TodayMovies",
  description: "今日影视：标题、描述和横滑影片卡，带集数、VIP 或评分角标。",
  props: z.object({
    title: z.string().optional(),
    items: z.array(
      z.object({
        title: z.string(),
        description: z.string().optional(),
        cover: image,
        badge: z.string().optional().describe("角标文案，例如 \"24集全\"。"),
        badgeType: z
          .enum(["episode", "vip", "rating", "none"])
          .optional()
          .describe("角标类型，决定颜色。"),
      }),
    ),
    description: z.string().optional(),
    actionText: z.string().optional(),
    theme,
  }),
  component: ({ props }) => (
    <DsBlock bleed dark>
      <TodayMovieList
        标题={props.title}
        描述={props.description}
        操作文本={props.actionText}
        影片列表={props.items.map((item, index) => ({
          标题: item.title,
          描述: item.description,
          封面图: item.cover ?? dsMovieCovers[index % dsMovieCovers.length],
          角标文本: item.badge,
          角标类型: item.badgeType,
        }))}
        色彩模式={props.theme}
      />
    </DsBlock>
  ),
});

export const ReadingBanner = defineComponent({
  name: "ReadingBanner",
  description: "阅读类顶部横幅：书封、标题、描述、分类标签和分页圆点。整屏宽 360。",
  props: z.object({
    title: z.string(),
    description: z.string().optional(),
    tag: z.string().optional().describe("分类标签，例如 \"文学\"。"),
    cover: image,
    background: image,
    page: z.number().optional().describe("当前页，从 0 开始。"),
    pages: z
      .union([z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)])
      .optional()
      .describe("总页数。"),
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <TopBanner
        标题={props.title}
        描述={props.description}
        标签={props.tag}
        书封图片={props.cover}
        背景图片={props.background}
        当前页={props.page}
        页数={props.pages}
      />
    </DsBlock>
  ),
});

export const MediaBanner = defineComponent({
  name: "MediaBanner",
  description: "游戏/音乐/影视顶部横幅：整屏背景图加 Logo、标题、描述、标签和分页圆点。整屏宽 360。",
  props: z.object({
    scene: z.enum(["game", "music", "movie"]).optional().describe("预置场景，省略时用 game。"),
    title: z.string().optional(),
    description: z.string().optional(),
    tag: z.string().optional(),
    background: image,
    logo: image,
    gradient: z.string().optional().describe("智能渐变底色，例如 \"#24140B\"。"),
    page: z.number().optional(),
    pages: z
      .union([z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)])
      .optional(),
  }),
  component: ({ props }) => (
    <DsBlock bleed>
      <TopBanner2
        场景={props.scene}
        标题={props.title}
        描述={props.description}
        标签={props.tag}
        背景图片={props.background}
        Logo图片={props.logo}
        智能渐变色={props.gradient}
        当前页={props.page}
        页数={props.pages}
      />
    </DsBlock>
  ),
});

export const TopSongs = defineComponent({
  name: "TopSongs",
  description:
    "新歌榜小卡：排名、歌名和热度趋势。是一张白底榜单卡，不是整页；只有页面已经有推荐、歌单或播放器时，才拿它补充一个榜单区块。",
  props: z.object({
    title: z.string().optional().describe("默认「新歌榜」。"),
    songs: z.array(
      z.object({
        rank: z.number(),
        name: z.string(),
        trend: z.enum(["hot", "up", "new"]).optional(),
      }),
    ),
  }),
  component: ({ props }) => (
    <DsBlock fit>
      <DsTopSongs
        标题={props.title}
        歌曲列表={props.songs.map((song) => ({
          排名: song.rank,
          歌名: song.name,
          标签: song.trend,
        }))}
      />
    </DsBlock>
  ),
});

export const TwoColumn = defineComponent({
  name: "TwoColumn",
  description: "两列图文区块：一个标题加左右两张 160px 卡片。是 ImageCard 的现成排法。",
  props: z.object({
    title: z.string().describe("区块标题。"),
    items: z.array(
      z.object({
        title: z.string(),
        image,
        tag: z.string().optional(),
      }),
    ),
  }),
  component: ({ props }) => (
    <DsBlock>
      <TwoColumnLayout
        标题={props.title}
        卡片列表={props.items.map((item) => ({
          标题: item.title,
          图片: item.image,
          分类标签: item.tag,
        }))}
      />
    </DsBlock>
  ),
});

export const ArtistResultCard = defineComponent({
  name: "ArtistResultCard",
  description: "双歌手搜索结果卡：左右两位歌手、头像和作品横向列表。原稿 656px，这里缩放到手机宽度。",
  props: z.object({
    left: z.object({
      name: z.string(),
      avatar: image,
      prefix: z.string().optional().describe("名字前缀，例如 \"歌手\"。"),
      songs: z.string().optional().describe("歌曲数，例如 \"128 首\"。"),
      albums: z.string().optional().describe("专辑数，例如 \"12 张\"。"),
    }),
    albums: z.array(
      z.object({
        title: z.string(),
        image,
        tag: z.string().optional().describe("类型标签，例如 \"单曲\"。"),
        plays: z.string().optional().describe("播放量。"),
      }),
    ),
    right: z
      .object({
        name: z.string(),
        avatar: image,
        prefix: z.string().optional(),
        songs: z.string().optional(),
        albums: z.string().optional(),
      })
      .optional(),
  }),
  component: ({ props }) => (
    <DsBlock scaled>
      <ArtistSearchResultCard
        左侧头像={props.left.avatar}
        右侧头像={props.right?.avatar}
        左侧艺人={{
          名称: props.left.name,
          头像: props.left.avatar,
          前缀: props.left.prefix,
          歌曲数: props.left.songs,
          专辑数: props.left.albums,
        }}
        右侧艺人={
          props.right
            ? {
                名称: props.right.name,
                头像: props.right.avatar,
                前缀: props.right.prefix,
                歌曲数: props.right.songs,
                专辑数: props.right.albums,
              }
            : undefined
        }
        作品列表={props.albums.map((album) => ({
          标题: album.title,
          图片: album.image,
          类型标签: album.tag,
          播放量: album.plays,
        }))}
      />
    </DsBlock>
  ),
});
