/* eslint-disable react-refresh/only-export-components */
import type { ComponentPropsWithoutRef, ReactNode } from "react"
import { useState } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./floating-menu.css"

const standardMaterialLayerClassNames = [
  "hm-material-style-layer-floating-thick-fill-1",
  "hm-material-style-layer-floating-thick-fill-2",
  "hm-material-style-layer-floating-thick-effect-2",
  "hm-material-style-layer-floating-thick-effect-3",
  "hm-material-style-layer-floating-thick-effect-4",
  "hm-material-style-layer-floating-thick-effect-5",
  "hm-material-style-layer-floating-thick-effect-6",
  "hm-material-style-layer-floating-thick-effect-7",
  "hm-material-style-layer-floating-thick-effect-8",
] as const

/** 组数变体：控制菜单项数量（1-6） */
const floatingMenuGroupCounts = [1, 2, 3, 4, 5, 6] as const
type FloatingMenuGroupCount = (typeof floatingMenuGroupCounts)[number]

/** 通透度档位：保留以兼容旧调用；材质固定为标准档，取值不再生效 */
const floatingMenuOpacities = ["弱", "标准", "降档", "高"] as const
type FloatingMenuOpacity = (typeof floatingMenuOpacities)[number]

/** 菜单项状态：控制尾部指示器样式 */
const floatingMenuItemStates = ["collapse", "commence", "selected"] as const
type FloatingMenuItemState = (typeof floatingMenuItemStates)[number]

const DEFAULT_LEADING_ICON = "segmented_button_highlight"

/** 展开后的二级菜单项配置 */
interface FloatingMenuSubItem {
  /** 二级项文本标签 */
  label: string
  /** 点击回调 */
  onClick?: () => void
}

/** 单个菜单项配置 */
interface FloatingMenuItem {
  /** 项文本标签 */
  label: string
  /** 前置图标 */
  icon?: ReactNode
  /** 状态：collapse=右箭头, commence=下箭头, selected=勾选 */
  状态?: FloatingMenuItemState
  /** 右侧图标状态：collapse=右箭头, commence=下箭头, selected=勾选 */
  rightIconState?: FloatingMenuItemState
  /** 展开后的二级菜单项；未设置时按 submenuCount 生成默认 menu item */
  submenuItems?: FloatingMenuSubItem[]
  /** @deprecated 请使用 submenuItems */
  子菜单项?: FloatingMenuSubItem[]
  /** 该项展开后默认生成的二级项数量 */
  submenuCount?: FloatingMenuGroupCount
  /** 是否显示该项前置图标；未设置时继承组件级 leftIcon */
  leftIcon?: boolean
  /** 是否显示该项右侧状态；未设置时继承组件级 rightIcon */
  rightIcon?: boolean
  /** @deprecated 请使用 leftIcon */
  显示图标?: boolean
  /** @deprecated 请使用 rightIcon */
  显示状态?: boolean
  /** 尾部自定义元素（覆盖状态指示器） */
  trailing?: ReactNode
  /** 点击回调 */
  onClick?: () => void
}

interface FloatingMenuProps extends ComponentPropsWithoutRef<"div"> {
  /** 标题文本 */
  标题?: string
  /** 菜单项列表 */
  菜单项?: FloatingMenuItem[]
  /** 组数：菜单项数量（1-6），默认 3 */
  组数?: FloatingMenuGroupCount
  /** 通透度：保留以兼容旧调用；取值已忽略，材质固定为标准档（Light/Blur/FLOATING_THICK） */
  通透度?: FloatingMenuOpacity
  /** 是否显示菜单项前置图标，默认 false */
  leftIcon?: boolean
  /** 是否显示菜单项右侧状态指示器（箭头/勾选），默认 false */
  rightIcon?: boolean
  /** 右侧图标默认状态，默认 collapse */
  rightIconState?: FloatingMenuItemState
  /** 展开后默认生成的二级项数量，默认 3 */
  submenuCount?: FloatingMenuGroupCount
  /** 当前展开的主菜单索引；null 表示全部收起 */
  openIndex?: number | null
  /** 非受控默认展开的主菜单索引；null 表示默认全部收起 */
  defaultOpenIndex?: number | null
  /** 展开项变化回调 */
  onOpenIndexChange?: (index: number | null) => void
  /** @deprecated 请使用 leftIcon */
  显示图标?: boolean
  /** @deprecated 请使用 rightIcon */
  显示状态?: boolean
}

/* ── Trailing indicator icons (SVG) ── */
function ChevronRight() {
  return <HMSymbolIcon name="chevron_right" size={24} />
}

function ChevronDown() {
  return <HMSymbolIcon name="chevron_down" size={24} />
}

function Checkmark() {
  return <HMSymbolIcon name="checkmark" size={24} />
}

function getTrailingIcon(状态: FloatingMenuItemState) {
  switch (状态) {
    case "collapse":
      return <ChevronRight />
    case "commence":
      return <ChevronDown />
    case "selected":
      return <Checkmark />
  }
}

/**
 * FloatingMenu — 浮动菜单组件
 *
 * 基于 Pixso 设计稿 node 5373:1165 实现。
 * 组数变体（1-6 项）；通透度 prop 保留以兼容旧调用，但取值被忽略，材质固定为标准档 Light/Blur/FLOATING_THICK。
 *
 * @see https://pixso.cn/app/design/QeDttX-H4qVEUZXJjNfTCw?item-id=5373:1165
 */
function FloatingMenu({
  标题 = "标题",
  菜单项 = [],
  组数 = 3,
  通透度 = "标准",
  leftIcon,
  rightIcon,
  rightIconState = "collapse",
  submenuCount = 3,
  openIndex,
  defaultOpenIndex = null,
  onOpenIndexChange,
  显示图标,
  显示状态,
  className,
  ...rest
}: FloatingMenuProps) {
  /* 只取前 N 项，N = 组数 */
  const visibleItems = 菜单项.slice(0, 组数)
  const [uncontrolledOpenIndex, setUncontrolledOpenIndex] =
    useState<number | null>(defaultOpenIndex)
  const showLeftIcon = leftIcon ?? 显示图标 ?? false
  const showRightIcon = rightIcon ?? 显示状态 ?? false
  const activeOpenIndex = clampOpenIndex(
    openIndex ?? uncontrolledOpenIndex,
    visibleItems.length,
  )

  const handleItemClick = (item: FloatingMenuItem, index: number) => {
    const nextOpenIndex = activeOpenIndex === index ? null : index

    item.onClick?.()

    if (openIndex === undefined) {
      setUncontrolledOpenIndex(nextOpenIndex)
    }

    onOpenIndexChange?.(nextOpenIndex)
  }

  return (
    <div
      className={cn(
        "hm-floating-menu",
        "hm-material-style-layer-floating-thick-effect-1",
        className,
      )}
      data-通透度={通透度}
      {...rest}
    >
      {standardMaterialLayerClassNames.map((layerClassName) => (
        <span
          className={cn("hm-material-style-layer", layerClassName)}
          key={layerClassName}
        />
      ))}
      <div className="hm-floating-menu__content">
        {/* Title row */}
        <div className="hm-floating-menu__title">
          <span className="hm-floating-menu__title-text">{标题}</span>
        </div>

        {/* Item rows */}
        {visibleItems.map((item, index) => {
          const submenuItems = resolveSubmenuItems(item, submenuCount)
          const itemIsOpen = activeOpenIndex === index
          const showItemIcon = item.leftIcon ?? item.显示图标 ?? showLeftIcon
          const showItemState = item.rightIcon ?? item.显示状态 ?? showRightIcon
          const itemRightIconState =
            itemIsOpen && submenuItems.length > 0
              ? "commence"
              : item.rightIconState ?? item.状态 ?? rightIconState

          return (
            <div className="hm-floating-menu__group" key={index}>
              <button
                type="button"
                className="hm-floating-menu__item"
                aria-expanded={submenuItems.length > 0 ? itemIsOpen : undefined}
                onClick={() => handleItemClick(item, index)}
              >
                {/* Leading icon (only when leftIcon is enabled) */}
                {showItemIcon && (
                  <span className="hm-floating-menu__item-icon">
                    {item.icon ?? (
                      <HMSymbolIcon name={DEFAULT_LEADING_ICON} size={24} />
                    )}
                  </span>
                )}

                {/* Label */}
                <span className="hm-floating-menu__item-text">{item.label}</span>

                {/* Trailing indicator (only when rightIcon is enabled) */}
                {showItemState && (
                  <span className="hm-floating-menu__item-trailing">
                    {item.trailing ?? getTrailingIcon(itemRightIconState)}
                  </span>
                )}
              </button>
              {itemIsOpen && submenuItems.length > 0 ? (
                <div className="hm-floating-menu__submenu">
                  {submenuItems.map((submenuItem, submenuIndex) => (
                    <button
                      className="hm-floating-menu__submenu-item"
                      key={`${submenuItem.label}-${submenuIndex}`}
                      type="button"
                      onClick={submenuItem.onClick}
                    >
                      <span className="hm-floating-menu__submenu-text">
                        {submenuItem.label}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export {
  FloatingMenu,
  floatingMenuGroupCounts,
  floatingMenuOpacities,
  floatingMenuItemStates,
}
export type {
  FloatingMenuProps,
  FloatingMenuItem,
  FloatingMenuSubItem,
  FloatingMenuGroupCount,
  FloatingMenuOpacity,
  FloatingMenuItemState,
}

function resolveSubmenuItems(
  item: FloatingMenuItem,
  fallbackCount: FloatingMenuGroupCount,
) {
  const items = item.submenuItems ?? item.子菜单项

  if (items) {
    return items.slice(0, 6)
  }

  return createDefaultSubmenuItems(item.submenuCount ?? fallbackCount)
}

function createDefaultSubmenuItems(count: FloatingMenuGroupCount) {
  return Array.from({ length: count }, (): FloatingMenuSubItem => ({
    label: "menu item",
  }))
}

function clampOpenIndex(index: number | null | undefined, length: number) {
  if (index === null || index === undefined || length <= 0) {
    return null
  }

  return Math.min(Math.max(index, 0), length - 1)
}
