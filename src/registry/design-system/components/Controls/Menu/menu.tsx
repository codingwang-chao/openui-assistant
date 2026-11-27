/* eslint-disable react-refresh/only-export-components */
import type { ComponentPropsWithoutRef, ReactNode } from "react"

import { Divider } from "@/registry/design-system/components/Views/Divider"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./menu.css"

/* ─── Variant axes (from DSL 18:36032, 65 components) ─── */

/** Menu-2in1 (320:12382~12392) */
const menuTypes = [
  "Text with icon",
  "Text with subtitle",
  "subMenu",
  "PopupMenu",
] as const
type MenuType = (typeof menuTypes)[number]

/** .single line (320:12345~12366) */
const menuItemTypes = [
  "Normal",
  "selected",
  "right element",
  "with select",
  "List title",
] as const
type MenuItemType = (typeof menuItemTypes)[number]

/** .Primary list (1:9552~1:9568) */
const menuItemStates = [
  "collapse",
  "commence",
  "selected",
] as const
type MenuItemState = (typeof menuItemStates)[number]

/** Menu-Phone (21:36xxx) */
const menuGroupCounts = ["1", "2", "3", "4", "5", "6"] as const
type MenuGroupCount = (typeof menuGroupCounts)[number]

const menuTransparencies = ["标准", "高", "降档", "弱"] as const
type MenuTransparency = (typeof menuTransparencies)[number]

const menuPositions = [
  "上1", "上2", "上3",
  "下1", "下2", "下3",
  "左1", "左2", "左3",
  "右1", "右2", "右3",
] as const
type MenuPosition = (typeof menuPositions)[number]

/* ─── Design icons (.highlight HM Symbol; trailing icons remain Pixso vectors) ─── */

function HighlightIcon() {
  return <HMSymbolIcon name="segmented_button_highlight" size={24} />
}

function ArrowRightIcon() {
  return <HMSymbolIcon name="chevron_right" size={24} />
}

function ArrowBottomIcon() {
  return <HMSymbolIcon name="chevron_down" size={24} />
}

function CheckmarkIcon() {
  return <HMSymbolIcon name="checkmark" size={24} />
}

/* ─── Item shape ─── */

interface MenuItem {
  /** 项文本标签 */
  label: string
  /** 前置图标 (.highlight 24×24) */
  icon?: ReactNode
  /** 状态: collapse=右箭头, commence=下箭头, selected=勾选 (Phone) */
  状态?: MenuItemState
  /** 类型: Normal/selected/right element/with select/List title (PC) */
  类型?: MenuItemType
  /** 副标题 (Text with subtitle) */
  subtitle?: string
  /** 右侧快捷文本 */
  shortcut?: string
  /** 尾部自定义元素 */
  trailing?: ReactNode
  /** 是否禁用 */
  disabled?: boolean
  /** 点击回调 */
  onClick?: () => void
}

interface MenuGroup {
  /** 组标题 (.Title: Bold 18px) */
  标题?: string
  /** 组内菜单项 */
  菜单项: MenuItem[]
}

interface MenuProps extends ComponentPropsWithoutRef<"div"> {
  /** 外观: "手机"=Menu-Phone (224/r=20/blur), "PC"=Menu-2in1 (224/r=8/shadow) */
  外观?: "手机" | "PC"
  /** 菜单类型 (PC 模式) */
  菜单类型?: MenuType
  /** 菜单组数据 */
  items?: MenuGroup[]
  /** 是否浮动毛玻璃 */
  浮动?: boolean
  /** 通透度 (浮动模式) */
  通透度?: MenuTransparency
}

/* ─── Default items ─── */

const defaultPhoneItems: MenuGroup[] = [
  {
    标题: "Title",
    菜单项: [
      { label: "Menu Item", icon: <HighlightIcon />, 状态: "collapse" },
      { label: "Menu Item", icon: <HighlightIcon />, 状态: "collapse" },
      { label: "Menu Item", icon: <HighlightIcon />, 状态: "collapse" },
    ],
  },
]

const defaultPCItems: MenuGroup[] = [
  {
    菜单项: [
      { label: "菜单选项", icon: <HighlightIcon />, 类型: "Normal" },
      { label: "菜单选项", icon: <HighlightIcon />, 类型: "Normal" },
      { label: "菜单选项", icon: <HighlightIcon />, 类型: "Normal" },
      { label: "菜单选项", icon: <HighlightIcon />, 类型: "Normal" },
    ],
  },
]

/* ─── Phone item (.Primary list 192×48) ───
   DSL children order (right→left in drawing):
     .Arrow-right → text frame → .highlight
   Flex order (left→right in rendering):
     .highlight → text frame → .Arrow-right
*/

function PhoneItemRow({ item }: { item: MenuItem }) {
  const trailing = item.trailing ?? (
    item.状态 === "collapse" ? <ArrowRightIcon /> :
    item.状态 === "commence" ? <ArrowBottomIcon /> :
    item.状态 === "selected" ? <CheckmarkIcon /> : null
  )

  return (
    <button
      type="button"
      className={cn(
        "hm-menu__phone-item",
        item.状态 === "selected" && "hm-menu__phone-item--selected",
        item.disabled && "hm-menu__phone-item--disabled",
      )}
      onClick={item.onClick}
      disabled={item.disabled}
    >
      {/* .highlight leading icon 24×24 (LEFT) */}
      {item.icon && (
        <span className="hm-menu__phone-item-icon">{item.icon}</span>
      )}

      {/* Text frame: label + divider (CENTER, flex:1) */}
      <span className="hm-menu__phone-item-text-frame">
        <span className="hm-menu__phone-item-label">{item.label}</span>
        <Divider
          尺寸="0.5"
          颜色="rgba(0, 0, 0, 0.2)"
          className="hm-menu__phone-item-divider"
          aria-hidden="true"
        />
      </span>

      {/* .Arrow-right / .Arrow-bottom / .ok trailing 24×24 (RIGHT) */}
      {trailing && (
        <span className="hm-menu__phone-item-trailing">{trailing}</span>
      )}
    </button>
  )
}

/* ─── PC item (.single line 216×40) ─── */

function PCItemRow({ item, 菜单类型 }: { item: MenuItem; 菜单类型: MenuType }) {
  const type = item.类型 ?? "Normal"
  const isListTitle = type === "List title"
  const showSubtitle = 菜单类型 === "Text with subtitle" && item.subtitle

  const trailing = item.trailing ?? (
    type === "Normal" ? <ArrowRightIcon /> :
    type === "selected" || type === "with select" ? <CheckmarkIcon /> :
    null
  )

  const hasTrailing = type === "Normal" || type === "selected" || type === "with select"

  return (
    <button
      type="button"
      className={cn(
        "hm-menu__pc-item",
        `hm-menu__pc-item--${type.replace(/\s+/g, "-")}`,
        item.disabled && "hm-menu__pc-item--disabled",
      )}
      onClick={item.onClick}
      disabled={isListTitle || item.disabled}
    >
      {/* .bg interaction layer (absolute, r=4) */}
      <span className="hm-menu__pc-item-bg" aria-hidden />

      {/* .highlight icon 24×24 (LEFT) */}
      {item.icon && !isListTitle && (
        <span className="hm-menu__pc-item-icon">{item.icon}</span>
      )}

      {/* Label text (CENTER, flex:1) */}
      <span className="hm-menu__pc-item-label">{item.label}</span>

      {/* Subtitle for Text with subtitle */}
      {showSubtitle && (
        <span className="hm-menu__pc-item-subtitle">{item.subtitle}</span>
      )}

      {/* Shortcut text (right-aligned) */}
      {item.shortcut && (
        <span className="hm-menu__pc-item-shortcut">{item.shortcut}</span>
      )}

      {/* .Arrow-right / .ok trailing 24×24 (RIGHT) */}
      {hasTrailing && (
        <span className="hm-menu__pc-item-trailing">{trailing}</span>
      )}
    </button>
  )
}

/* ─── .Title (1:9548) 192×48 ─── */

function GroupTitle({ 标题 }: { 标题: string }) {
  return (
    <div className="hm-menu__title">
      <span className="hm-menu__title-text">{标题}</span>
    </div>
  )
}

/* ─── Main Component ─── */

/**
 * Menu — 菜单组件
 *
 * 基于 Pixso 设计稿 node 18:36032 (3.Menu - 菜单) 实现。
 * 覆盖 DSL 全部组件家族:
 * - Menu-Phone (21:36xxx): 224px, r=20, blur, shadow 60px
 * - Menu-2in1 (320:12382~12392): 224px, r=8, shadow 16px
 * - .single line (320:12345~12366): PC 单项 216×40 (5种类型)
 * - .Primary list (1:9552~1:9568): Phone 单项 192×48 (3种状态)
 * - .Primary Group (20:35966~35998): Phone 项目组
 * - items (320:12369~17024): PC 项目列表 (gap=2)
 * - .bg (2831:10255~10259): PC 交互背景 (4态)
 * - .Title (1:9548): 标题行 Bold 18px
 * - .Secondary list (1:9578): 文本行 Regular 16px
 * - .Divider (320:12395): 分割线 0.5px
 * - 位置 (331:13303~13325): 浮动定位 12方位
 *
 * @see https://pixso.cn/app/design/QeDttX-H4qVEUZXJjNfTCw?item-id=18:36032
 */
function Menu({
  外观 = "手机",
  菜单类型 = "Text with icon",
  items,
  浮动 = false,
  通透度 = "标准",
  className,
  ...rest
}: MenuProps) {
  const resolvedItems = items && items.length > 0
    ? items
    : (外观 === "手机" ? defaultPhoneItems : defaultPCItems)

  const isPhone = 外观 === "手机"

  return (
    <div
      className={cn(
        "hm-menu",
        isPhone ? "hm-menu--phone" : `hm-menu--pc hm-menu--pc-${菜单类型.replace(/\s+/g, "-")}`,
        浮动 && "hm-menu--floating",
        浮动 && `hm-menu--transparency-${通透度}`,
        className,
      )}
      data-外观={外观}
      data-菜单类型={菜单类型}
      data-浮动={浮动 ? "true" : undefined}
      {...rest}
    >
      <div className="hm-menu__inner">
        {resolvedItems.map((group, gi) => (
          <div key={gi} className="hm-menu__group">
            {group.标题 && <GroupTitle 标题={group.标题} />}
            <div className="hm-menu__items">
              {group.菜单项.map((item, ii) => (
                <div key={ii} className="hm-menu__item-wrapper">
                  {isPhone ? (
                    <PhoneItemRow item={item} />
                  ) : (
                    <PCItemRow item={item} 菜单类型={菜单类型} />
                  )}
                </div>
              ))}
            </div>
            {gi < resolvedItems.length - 1 && (
              <Divider
                尺寸="0.5"
                颜色="rgba(0, 0, 0, 0.2)"
                className="hm-menu__divider"
                aria-hidden="true"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export {
  Menu,
  menuTypes,
  menuItemTypes,
  menuItemStates,
  menuGroupCounts,
  menuTransparencies,
  menuPositions,
}
export type {
  MenuProps,
  MenuItem,
  MenuGroup,
  MenuType,
  MenuItemType,
  MenuItemState,
  MenuGroupCount,
  MenuTransparency,
  MenuPosition,
}
