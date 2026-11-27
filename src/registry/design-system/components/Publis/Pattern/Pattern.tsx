/**
 * Pattern — Settings page layout template
 * 1:1 restoration from Pixso node 5322:2028
 * https://pixso.cn/app/design/HA_e8I2mE7Oa0b5ZoeokSA?item-id=5322:2028
 *
 * Four layout variants controlled by `布局` prop:
 *   默认  (Default)    — Standard settings with 4 card groups
 *   文本  (Text)       — Text-heavy with description paragraph
 *   卡片  (Card)       — Card-focused with PopupTip at top
 *   插画  (Illustration) — Illustration hero with swiper dots
 *
 * Composes: StatusBar, TitleBar, ListPhone, PopupTip, Aibottombar
 */

import type { HTMLAttributes, ReactNode } from "react"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"
import { StatusBar } from "@/registry/design-system/components/Publis/StatusBar"
import { TitleBar } from "@/registry/design-system/components/Navigation/TitleBar"
import { ListPhone } from "@/registry/design-system/components/Container/ListPhone"
import { PopupTip, popupTipTypes } from "@/registry/design-system/components/Views/PopupTip"
import { SwiperDot } from "@/registry/design-system/components/Navigation/SwiperDot"
import { Aibottombar } from "@/registry/design-system/components/Publis/Aibottombar"
import illustrationSrcAsset from "@/registry/design-system/assets/illustration.png"
const illustrationSrc = (illustrationSrcAsset as unknown as { src: string }).src
import type { PatternLayout } from "./pattern.constants"
import "./pattern.css"

/* ------------------------------------------------------------------ */
/*  List item data shapes used by each card group                     */
/* ------------------------------------------------------------------ */

export interface PatternListItem {
  title: ReactNode
  right?: ReactNode
  subtitle?: ReactNode
}

export interface PatternCardGroup {
  items: [PatternListItem, PatternListItem]
}

export interface PatternSubHeader {
  标题: string
  副标题?: string
}

/* ------------------------------------------------------------------ */
/*  Props                                                             */
/* ------------------------------------------------------------------ */

export interface PatternProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Layout variant — maps to Pixso DSL field `设置布局` */
  布局?: PatternLayout

  /* ---- Content overrides ---------------------------------------- */
  /** TitleBar title text */
  titleBarTitle?: string
  /** Card groups data */
  cardGroups?: PatternCardGroup[]
  /** SubHeader data */
  subHeaders?: PatternSubHeader[]
  /** Footnote text (shown in 默认 variant) */
  footnote?: string
  /** Description text (shown in 文本 variant) */
  description?: string
  /** PopupTip title (shown in 卡片 variant) */
  popupTipTitle?: string
  /** PopupTip description */
  popupTipDescription?: string
  /** Illustration title (shown in 插画 variant) */
  illustrationTitle?: string
  /** Illustration description */
  illustrationDescription?: string
  /** Illustration image source */
  illustrationSrc?: string
  /** Illustration children for custom content */
  illustrationChildren?: ReactNode
}

/* ------------------------------------------------------------------ */
/*  Internal helpers                                                  */
/* ------------------------------------------------------------------ */

/** CardGroup — inline component, not exported */
function CardGroup({ items, className }: { items: PatternListItem[]; className?: string }) {
  return (
    <div className={cn("pattern__card-group", className)}>
      {items.map((item, i) => (
        <ListPhone
          key={i}
          行数="1"
          title={item.title}
          subtitle={item.subtitle}
          right={item.right ? "Text" : "Arrow"}
          rightText={item.right}
          divider={i < items.length - 1}
        />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Default layout                                                    */
/* ------------------------------------------------------------------ */

function DefaultLayout({
  cardGroups,
  subHeaders,
  footnote,
  titleBarTitle,
}: Required<Pick<PatternProps, "cardGroups" | "subHeaders" | "footnote" | "titleBarTitle">>) {
  return (
    <div className="pattern__phone flex flex-col items-center">
      {/* Status bar */}
      <StatusBar {...{ "Color Mode": "Light" }} />

      {/* Title bar */}
      <div className="w-[328px]">
        <TitleBar
          category="secondary page-phone"
          title={titleBarTitle}
          leadingAction={
            { kind: "back", label: "返回" }
          }
        />
      </div>

      {/* SubHeader #1 subtitle */}
      {subHeaders.length > 0 && subHeaders[0].副标题 && (
        <p className="mt-[28px] w-[328px] pl-3 text-[14px] leading-[20px] text-[var(--harmony-font-secondary)]">
          {subHeaders[0].副标题}
        </p>
      )}

      {/* Card groups #1 & #2 */}
      {cardGroups.length > 0 && (
        <CardGroup items={cardGroups[0].items} className="mt-[8px]" />
      )}
      {cardGroups.length > 1 && (
        <CardGroup items={cardGroups[1].items} className="mt-3" />
      )}

      {/* Footnote */}
      <p className="mt-2 w-[328px] pl-3 text-[12px] leading-[16px] text-[var(--harmony-font-tertiary)]">{footnote}</p>

      {/* Card group #3 */}
      {cardGroups.length > 2 && (
        <CardGroup items={cardGroups[2].items} className="mt-4" />
      )}

      {/* SubHeader #2 subtitle */}
      {subHeaders.length > 1 && subHeaders[1].副标题 && (
        <p className="mt-[28px] w-[328px] pl-3 text-[14px] leading-[20px] text-[var(--harmony-font-secondary)]">
          {subHeaders[1].副标题}
        </p>
      )}

      {/* Card group #4 */}
      {cardGroups.length > 3 && (
        <CardGroup items={cardGroups[3].items} className="mt-[8px]" />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Text layout                                                       */
/* ------------------------------------------------------------------ */

function TextLayout({
  cardGroups,
  subHeaders,
  titleBarTitle,
  description,
  footnote,
}: Required<Pick<PatternProps, "cardGroups" | "subHeaders" | "titleBarTitle" | "description" | "footnote">>) {
  return (
    <div className="pattern__phone flex flex-col items-center">
      {/* Status bar */}
      <StatusBar {...{ "Color Mode": "Light" }} />

      {/* Title bar */}
      <div className="w-[328px]">
        <TitleBar
          category="secondary page-phone"
          title={titleBarTitle}
          leadingAction={{ kind: "back", label: "返回" }}
        />
      </div>

      {/* Description text block */}
      <div className="mt-[16px] w-[328px] pl-3 flex justify-start">
        <p className="pattern__text-description">{description}</p>
      </div>

      {/* SubHeader subtitle */}
      {subHeaders.length > 0 && subHeaders[0].副标题 && (
        <p className="mt-[28px] w-[328px] pl-3 text-[14px] leading-[20px] text-[var(--harmony-font-secondary)]">
          {subHeaders[0].副标题}
        </p>
      )}

      {/* Card groups #1 & #2 */}
      {cardGroups.length > 0 && (
        <CardGroup items={cardGroups[0].items} className="mt-[8px]" />
      )}
      {cardGroups.length > 1 && (
        <CardGroup items={cardGroups[1].items} className="mt-3" />
      )}

      {/* Footnote */}
      <p className="mt-2 w-[328px] pl-3 text-[12px] leading-[16px] text-[var(--harmony-font-tertiary)]">{footnote}</p>

      {/* Card group #3 */}
      {cardGroups.length > 2 && (
        <CardGroup items={cardGroups[2].items} className="mt-4" />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Card (卡片) layout                                                */
/* ------------------------------------------------------------------ */

function CardLayout({
  cardGroups,
  subHeaders,
  titleBarTitle,
  popupTipDescription,
}: Required<
  Pick<
    PatternProps,
    "cardGroups" | "subHeaders" | "titleBarTitle" | "popupTipTitle" | "popupTipDescription"
  >
>) {
  return (
    <div className="pattern__phone flex flex-col items-center">
      {/* Status bar */}
      <StatusBar {...{ "Color Mode": "Light" }} />

      {/* Title bar */}
      <div className="w-[328px]">
        <TitleBar
          category="secondary page-phone"
          title={titleBarTitle}
          leadingAction={{ kind: "back", label: "返回" }}
        />
      </div>

      {/* PopupTip card */}
      <div className="mt-[8px]">
        <PopupTip
          类型={popupTipTypes[5]}
          description={popupTipDescription}
        />
      </div>

      {/* SubHeader subtitle */}
      {subHeaders.length > 0 && subHeaders[0].副标题 && (
        <p className="mt-[28px] w-[328px] pl-3 text-[14px] leading-[20px] text-[var(--harmony-font-secondary)]">
          {subHeaders[0].副标题}
        </p>
      )}

      {/* 3 Card groups */}
      {cardGroups.map((group, i) => (
        <CardGroup key={i} items={group.items} className={i === 0 ? "mt-[8px]" : "mt-3"} />
      ))}

      {/* Footnote */}
      <p className="mt-2 w-[328px] pl-3 text-[12px] leading-[16px] text-[var(--harmony-font-tertiary)]">退出账号后，部分功能将不可用</p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Illustration (插画) layout                                        */
/* ------------------------------------------------------------------ */

function IllustrationLayout({
  cardGroups,
  titleBarTitle,
  illustrationTitle,
  illustrationDescription,
  illustrationSrc,
  illustrationChildren,
}: Required<
  Pick<
    PatternProps,
    "cardGroups" | "titleBarTitle" | "illustrationTitle" | "illustrationDescription" | "illustrationSrc"
  >
> & { illustrationChildren?: ReactNode }) {
  return (
    <div className="pattern__phone flex flex-col items-center">
      {/* Status bar */}
      <StatusBar {...{ "Color Mode": "Light" }} />

      {/* Title bar — Back with 1 icon variant */}
      <div className="w-[328px]">
        <TitleBar
          category="secondary page-phone"
          title={titleBarTitle}
          Icon={1}
          leadingAction={{ kind: "back", label: "返回" }}
        />
      </div>

      {/* Illustration area */}
      <div className="mt-[8px] size-[288px] overflow-hidden flex items-center justify-center">
        {illustrationChildren || (
          illustrationSrc ? (
            <img
              src={illustrationSrc}
              alt={illustrationTitle}
              className="size-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <HMSymbolIcon
                name="rectangle"
                size={64}
                style={{ transform: "rotate(90deg)" }}
              />
              <span className="text-xs">Illustration</span>
            </div>
          )
        )}
      </div>

      {/* Illustration title */}
      <h2 className="mt-[24px] w-[312px] text-center text-[var(--harmony-font-size-title-s)] font-medium leading-[27px] text-[var(--harmony-font-primary)]">
        {illustrationTitle}
      </h2>

      {/* Illustration description */}
      <p className="pattern__illustration-desc mt-[8px] pl-3">{illustrationDescription}</p>

      {/* Swiper dot indicator */}
      <SwiperDot className="mt-[8px]" {...{ "Multi Dot": "OFF", 组数: 3 }} />

      {/* Card group */}
      {cardGroups.length > 0 && (
        <CardGroup items={cardGroups[0].items} className="mt-[8px]" />
      )}

      {/* Footnote */}
      <p className="mt-2 w-[328px] pl-3 text-[12px] leading-[16px] text-[var(--harmony-font-tertiary)]">了解更多关于设置信息</p>

      {/* Aibottombar */}
      <div className="absolute bottom-0 left-0 w-full">
        <Aibottombar {...{ "Color Mode": "Light" }} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Pattern (main component)                                          */
/* ------------------------------------------------------------------ */

const defaultCardGroups: PatternCardGroup[] = [
  { items: [{ title: "账号与安全" }, { title: "隐私设置" }] },
  { items: [{ title: "通知管理" }, { title: "通用设置" }] },
  { items: [{ title: "主题与壁纸" }, { title: "字体与显示" }] },
  { items: [{ title: "存储与数据" }, { title: "辅助功能" }] },
]

const defaultSubHeaders: PatternSubHeader[] = [
  { 标题: "常用设置", 副标题: "包含账户、隐私等基础管理功能" },
  { 标题: "更多设置", 副标题: "其他管理选项" },
]

const textCardGroups: PatternCardGroup[] = [
  { items: [{ title: "账号与安全" }, { title: "隐私设置" }] },
  { items: [{ title: "通知管理" }, { title: "通用设置" }] },
  { items: [{ title: "主题与壁纸" }, { title: "字体与显示" }] },
]

export function Pattern({
  布局 = "默认",
  titleBarTitle = "设置",
  cardGroups,
  subHeaders,
  footnote = "设置应用的各项参数，以上信息仅部分展示",
  description = "管理您的账户信息、隐私与安全设置，以及应用权限和应用通知偏好。所有个性化选项均集中于此页面中。",
  popupTipTitle = "新功能提示",
  popupTipDescription = "新的暗色模式已上线，前往设置主题与壁纸中体验更护眼的深色界面风格。",
  illustrationTitle = "个性化您的专属设置",
  illustrationDescription = "管理您的账户、隐私、通知和应用权限偏好",
  illustrationSrc: illustrationSrcProp = "",
  illustrationChildren,
  className,
  ...rest
}: PatternProps) {
  const sharedProps = {
    cardGroups: cardGroups ?? (布局 === "默认" ? defaultCardGroups : textCardGroups),
    subHeaders: subHeaders ?? (布局 === "默认" ? defaultSubHeaders : [{ 标题: "常用设置", 副标题: "包含账户、隐私等基础管理功能" }]),
    titleBarTitle,
    footnote: footnote ?? "设置应用的各项参数，以上信息仅部分展示",
    description,
    popupTipTitle,
    popupTipDescription,
    illustrationTitle,
    illustrationDescription,
    illustrationSrc: illustrationSrcProp || illustrationSrc,
  }

  return (
    <div className={cn(className)} {...rest}>
      {布局 === "默认" && <DefaultLayout {...sharedProps} footnote={sharedProps.footnote} />}
      {布局 === "文本" && <TextLayout {...sharedProps} cardGroups={sharedProps.cardGroups.slice(0, 3)} />}
      {布局 === "卡片" && <CardLayout {...sharedProps} cardGroups={sharedProps.cardGroups.slice(0, 3)} />}
      {布局 === "插画" && (
        <IllustrationLayout
          {...sharedProps}
          cardGroups={sharedProps.cardGroups.slice(0, 1)}
          illustrationChildren={illustrationChildren}
        />
      )}
    </div>
  )
}
