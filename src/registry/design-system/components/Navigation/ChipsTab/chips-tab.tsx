import type {
  ComponentPropsWithoutRef,
  HTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
} from "react"
import { useState } from "react"

import { HMSymbolIcon, type HMSymbolIconName } from "@/registry/design-system/components/HMSymbolIcon"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./chips-tab.css"

const chipsTabStates = ["activated", "enable"] as const
const chipsTabMaterials = [
  "默认",
  "材质-标准",
  "材质-弱",
  "材质-强",
  "材质-降档",
] as const
const chipsTabBarTypes = ["tab", "tab with icon", "icontab"] as const
const chipsTabBarMaterials = ["强", "弱", "标准", "降档"] as const

type ChipsTabState = (typeof chipsTabStates)[number]
type ChipsTabMaterial = (typeof chipsTabMaterials)[number]
type ChipsTabBarType = (typeof chipsTabBarTypes)[number]
type ChipsTabBarMaterial = (typeof chipsTabBarMaterials)[number]

type ChipsTabElementProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "role">

interface ChipsTabProps extends ChipsTabElementProps {
  items?: readonly ChipsTabItem[]
  activeKey?: string
  defaultActiveKey?: string
  onActiveKeyChange?: (key: string, item: ChipsTabItem) => void
  状态?: ChipsTabState
  通透度?: ChipsTabMaterial
  /** 页签结构类型；`tab` 仅文案，`tab with icon` 带图标，`icontab` 仅图标（DSL 栏级变体，页级/c2d 复用） */
  类型?: ChipsTabBarType
  num?: boolean
  icon?: boolean
  numValue?: string
  iconElement?: ReactNode
  children?: ReactNode
  /** 页签禁用（非原生 button disabled，使用 aria-disabled + 不可聚焦） */
  disabled?: boolean
}

export interface ChipsTabItem {
  key: string
  label: string
  icon?: HMSymbolIconName | ReactNode
  /** 选中态图标；未设置时回退到 `icon` */
  activeIcon?: HMSymbolIconName | ReactNode
  numValue?: string
  disabled?: boolean
}

export interface ChipsTabPhoneItem {
  key: string
  label: string
  numValue?: string
  icon?: HMSymbolIconName | ReactNode
  /** 选中态图标；未设置时回退到 `icon` */
  activeIcon?: HMSymbolIconName | ReactNode
  /** @deprecated Use `icon` in new array item data. */
  iconElement?: ReactNode
  disabled?: boolean
}

export type ChipsTabPhoneProps = ComponentPropsWithoutRef<"nav"> & {
  items?: readonly ChipsTabPhoneItem[]
  activeKey?: string
  defaultActiveKey?: string
  onActiveKeyChange?: (key: string, item: ChipsTabPhoneItem) => void
  类型?: ChipsTabBarType
  栏通透度?: ChipsTabBarMaterial
  showMore?: boolean
  onMoreClick?: (event: MouseEvent<HTMLButtonElement>) => void
  moreAriaLabel?: string
  item通透度?: ChipsTabMaterial
  itemNum?: boolean
  itemIcon?: boolean
}

function DefaultTVIcon() {
  return <HMSymbolIcon name="tv" size={16} aria-hidden />
}

function MoreIcon() {
  return <HMSymbolIcon name="dot_grid_2x2" size={24} aria-hidden />
}

function renderChipsTabIcon(icon: ChipsTabItem["icon"]) {
  if (typeof icon === "string") {
    return <HMSymbolIcon name={icon} size={16} aria-hidden />
  }

  return icon
}

interface ChipsTabListProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  items: readonly ChipsTabItem[]
  activeKey?: string
  类型?: ChipsTabBarType
  通透度?: ChipsTabMaterial
  num?: boolean
  icon?: boolean
  onItemSelect?: (item: ChipsTabItem) => void
  /** 默认 true；嵌入 Phone 栏时由外层 viewport 承担 tablist */
  asTabList?: boolean
}

function ChipsTabList({
  items,
  activeKey,
  类型: tabType = "tab with icon",
  通透度: material = "默认",
  num = false,
  icon: showIconProp,
  onItemSelect,
  asTabList = true,
  className,
  ...props
}: ChipsTabListProps) {
  const iconOnlyBar = tabType === "icontab"
  const showItemText = !iconOnlyBar

  return (
    <div
      className={cn(
        "pixso-chips-tab-list",
        c2dClass("ChipsTab", {
          类型: tabType,
          通透度: material,
          num: String(num),
          icon: String(showIconProp ?? false),
        }),
        className
      )}
      role={asTabList ? "tablist" : undefined}
      aria-label={asTabList ? "Chips tabs" : undefined}
      {...props}
    >
      {items.map((item) => {
        const isActive = item.key === activeKey
        const resolvedIcon = isActive
          ? (item.activeIcon ?? item.icon)
          : item.icon

        return (
          <ChipsTabItemView
            key={item.key}
            状态={isActive ? "activated" : "enable"}
            通透度={material}
            类型={tabType}
            num={num && showItemText}
            icon={iconOnlyBar ? true : showIconProp ?? Boolean(resolvedIcon)}
            numValue={item.numValue}
            iconElement={
              resolvedIcon ? renderChipsTabIcon(resolvedIcon) : undefined
            }
            disabled={item.disabled}
            className={[
              !showItemText && "pixso-chips-tab--icon-only",
              item.disabled && "pixso-chips-tab--disabled",
            ].filter(Boolean).join(" ")}
            onClick={() => onItemSelect?.(item)}
          >
            {showItemText ? item.label : null}
          </ChipsTabItemView>
        )
      })}
    </div>
  )
}

function ChipsTabItemView({
  状态: state = "enable",
  通透度: material = "默认",
  类型: tabType,
  num = true,
  icon,
  numValue = "999",
  iconElement,
  children = "Title",
  className,
  "aria-selected": ariaSelected,
  tabIndex: tabIndexProp,
  disabled,
  onClick,
  onKeyDown,
  ...props
}: Omit<
  ChipsTabProps,
  "items" | "activeKey" | "defaultActiveKey" | "onActiveKeyChange"
>) {
  const isActivated = state === "activated"
  const iconOnly = tabType === "icontab"
  const showIcon = icon ?? (tabType === "tab" ? false : true)
  const showNum = num && !iconOnly
  const showText = !iconOnly
  const tabIndex =
    tabIndexProp ?? (disabled ? -1 : isActivated ? 0 : -1)

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || disabled) {
      return
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      event.currentTarget.click()
    }
  }

  return (
    <div
      role="tab"
      aria-selected={ariaSelected ?? isActivated}
      aria-disabled={disabled || undefined}
      tabIndex={tabIndex}
      className={cn(
        "pixso-chips-tab",
        isActivated ? "pixso-chips-tab--activated" : "pixso-chips-tab--enable",
        iconOnly && "pixso-chips-tab--icon-only",
        className
      )}
      data-state={state}
      data-material={material}
      data-type={tabType}
      data-num={showNum}
      data-icon={showIcon}
      onClick={disabled ? undefined : onClick}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {showIcon ? (
        <span className="pixso-chips-tab__icon">
          {iconElement ?? <DefaultTVIcon />}
        </span>
      ) : null}
      {showText ? (
        <span className="pixso-chips-tab__text-group">
          <span className="pixso-chips-tab__title">{children}</span>
          {showNum && numValue ? (
            <span className="pixso-chips-tab__num">{numValue}</span>
          ) : null}
        </span>
      ) : null}
    </div>
  )
}

function ChipsTab({
  items,
  activeKey,
  defaultActiveKey,
  onActiveKeyChange,
  类型: tabType = "tab with icon",
  通透度: material = "默认",
  num = false,
  icon: showIconProp,
  className,
  ...props
}: ChipsTabProps) {
  const hasItems = Boolean(items?.length)
  const [internalActiveKey, setInternalActiveKey] = useState(() =>
    resolveInitialActiveKey(items ?? [], defaultActiveKey)
  )

  if (!hasItems) {
    return (
      <ChipsTabItemView
        类型={tabType}
        通透度={material}
        num={num}
        icon={showIconProp}
        className={cn(
          className,
          c2dClass("ChipsTab", {
            类型: tabType,
            通透度: material,
            num: String(num ?? false),
            icon: String(showIconProp ?? false),
          })
        )}
        {...props}
      />
    )
  }

  const currentActiveKey =
    activeKey ?? internalActiveKey ?? defaultActiveKey ?? items?.[0]?.key

  const handleSelect = (item: ChipsTabItem) => {
    if (item.disabled) {
      return
    }

    setInternalActiveKey(item.key)
    onActiveKeyChange?.(item.key, item)
  }

  return (
    <ChipsTabList
      items={items ?? []}
      activeKey={currentActiveKey}
      类型={tabType}
      通透度={material}
      num={num}
      icon={showIconProp}
      onItemSelect={handleSelect}
      className={className}
      {...props}
    />
  )
}

function getPreviewItems(count = 5): ChipsTabPhoneItem[] {
  return Array.from({ length: count }, (_, index) => ({
    key: `chip-${index + 1}`,
    label: "Title",
  }))
}

function resolveInitialActiveKey(
  items: readonly { key: string }[],
  defaultActiveKey: string | undefined
) {
  if (defaultActiveKey && items.some((item) => item.key === defaultActiveKey)) {
    return defaultActiveKey
  }

  return items[0]?.key
}

function ChipsTabPhone({
  items,
  activeKey,
  defaultActiveKey,
  onActiveKeyChange,
  类型: barType = "tab with icon",
  栏通透度: barMaterial = "标准",
  showMore = false,
  onMoreClick,
  moreAriaLabel = "More",
  item通透度: itemMaterial = "默认",
  itemNum = true,
  itemIcon = true,
  className,
  ...props
}: ChipsTabPhoneProps) {
  const resolvedItems = items?.length ? items : getPreviewItems()
  const [internalActiveKey, setInternalActiveKey] = useState(() =>
    resolveInitialActiveKey(resolvedItems, defaultActiveKey)
  )
  const isControlled = activeKey !== undefined
  const currentActiveKey = isControlled
    ? activeKey
    : internalActiveKey ?? resolvedItems[0]?.key

  const iconOnlyBar = barType === "icontab"
  const showItemIcon = iconOnlyBar ? true : itemIcon
  const useMask = barType === "tab with icon"
  const phoneItems = resolvedItems.map((item) => ({
    ...item,
    icon: item.icon ?? item.iconElement,
  }))

  const handleSelect = (item: ChipsTabPhoneItem) => {
    if (item.disabled) {
      return
    }

    if (!isControlled) {
      setInternalActiveKey(item.key)
    }

    onActiveKeyChange?.(item.key, item)
  }

  return (
    <nav
      className={cn("pixso-chips-tab-phone", className)}
      data-type={barType}
      data-bar-material={barMaterial}
      aria-label="Chips tabs"
      {...props}
    >
      <div
        className={`pixso-chips-tab-phone__viewport${useMask ? " pixso-chips-tab-phone__viewport--mask" : ""}`}
        role="tablist"
      >
        <ChipsTabList
          items={phoneItems}
          activeKey={currentActiveKey}
          类型={barType}
          通透度={itemMaterial}
          num={itemNum}
          icon={showItemIcon}
          onItemSelect={handleSelect}
          asTabList={false}
          className="pixso-chips-tab-phone__rail"
        />
      </div>

      {showMore ? (
        <button
          type="button"
          className="pixso-chips-tab-phone__more"
          aria-label={moreAriaLabel}
          onClick={onMoreClick}
        >
          <MoreIcon />
        </button>
      ) : null}
    </nav>
  )
}

export {
  ChipsTab,
  ChipsTabPhone,
  chipsTabBarMaterials,
  chipsTabBarTypes,
  chipsTabMaterials,
  chipsTabStates,
}
export type {
  ChipsTabBarMaterial,
  ChipsTabBarType,
  ChipsTabMaterial,
  ChipsTabProps,
  ChipsTabState,
}
