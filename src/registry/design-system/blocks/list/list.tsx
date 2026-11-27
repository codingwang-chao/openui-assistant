/* eslint-disable react-refresh/only-export-components */
import { useState } from "react"
import type { HTMLAttributes, ReactNode } from "react"

import {
  ListPhone,
  listPhoneLine1LeftTypes,
  listPhoneLine2LeftTypes,
  listPhoneLine3LeftTypes,
} from "@/registry/design-system/components/Container/ListPhone"
import type {
  ListPhoneDividerMode,
  ListPhoneItemConfig,
  ListPhoneLeftType,
  ListPhoneLine1LeftType,
  ListPhoneLine2LeftType,
  ListPhoneLine3LeftType,
  ListPhoneRightType,
} from "@/registry/design-system/components/Container/ListPhone"
import type { HMSymbolIconName } from "@/registry/design-system/components/HMSymbolIcon"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./list.css"

// ============================================================
// Types
// ============================================================

/** Toggle state enum (same as ListPhone convention). */
export type ToggleSelected = "ON" | "OFF"

/** Visual container variant. */
export type ListVariant = "card" | "dropdown" | "grouped"

/**
 * Right-side control type.
 * Maps to ListPhone's `right` prop internally:
 *   switch → Switch, navigate → Arrow, dropdown → Menu select, etc.
 */
export type ListItemType =
  | "switch"
  | "navigate"
  | "dropdown"
  | "text"
  | "expand"
  | "radio"
  | "checkbox"
  | "none"

type ListItemRightConfig = Pick<
  ListPhoneItemConfig,
  | "right"
  | "rightSlot"
  | "rightIconGlyphs"
  | "rightSubtitle"
  | "rightBadgeText"
  | "rightImageSrc"
  | "rightImageAlt"
  | "rightExpanded"
  | "onRightAction"
  | "onRightExpandedChange"
>

/** Per-item configuration for the unified list block. */
export interface ListItem extends ListItemRightConfig {
  /** Unique key. Falls back to array index. */
  key?: string
  /** Legacy shorthand for a 24px custom left-side visual slot. Prefer left/leftIconName for built-in icons. */
  icon?: ReactNode
  /** Left addon variant forwarded to ListPhone. */
  left?: ListPhoneLeftType
  /** Built-in HM Symbol glyph forwarded to ListPhone's left icon variants. */
  leftIconName?: HMSymbolIconName
  /** Built-in left icon glyph size override forwarded to ListPhone. */
  leftIconSize?: number
  /** Built-in left icon glyph color override forwarded to ListPhone. Prefer Harmony CSS variables. */
  leftIconColor?: string
  /** Built-in left icon container background override forwarded to ListPhone. Prefer Harmony CSS variables. */
  leftIconBackground?: string
  /** Built-in left icon container radius override forwarded to ListPhone. */
  leftIconRadius?: number | string
  /** Custom left content slot forwarded to ListPhone. Replaces the left addon area entirely. */
  leftSlot?: ReactNode
  /** Layout footprint for a custom left slot; controls row height and full-divider geometry. */
  leftSlotFootprint?: ListPhoneLeftType
  /** Text used by ListPhone's mini left icon variants. */
  leftText?: ReactNode
  /** Text used by ListPhone's left badge variants. */
  leftBadgeText?: ReactNode
  /** Controlled state for ListPhone's left switch variant. */
  leftSelected?: ToggleSelected | boolean
  /** Initial state for ListPhone's left switch variant. */
  defaultLeftSelected?: ToggleSelected | boolean
  /** Change handler for ListPhone's left switch variant. */
  onLeftSelectedChange?: (selected: ToggleSelected) => void
  /** Number of text lines ("1" = title only, "2" = title + subtitle, "3" = title + subtitle + description). */
  lines?: "1" | "2" | "3"
  /** @deprecated ListPhone height is resolved from lines, leading, and right composition. */
  size?: "S" | "M" | "L" | "XL" | "XXL"
  /** Primary text (always shown). */
  title: ReactNode
  /** Secondary text (shown when lines >= "2"). */
  subtitle?: ReactNode
  /** Tertiary text (shown when lines === "3"). */
  description?: ReactNode
  /** Exact ListPhone/Pixso right-side variant. Takes precedence over `type`. */
  right?: ListPhoneRightType
  /** Right-side control type alias. Default varies by variant; use `right` for exact DSL values. */
  type?: ListItemType
  /** Right-side display text (shown for "dropdown", "navigate", "text" types). */
  value?: ReactNode
  /** Custom right content. It replaces the built-in right control. */
  rightSlot?: ReactNode
  /** Initial toggle state (uncontrolled). */
  defaultSelected?: ToggleSelected
  /** Controlled toggle state. */
  selected?: ToggleSelected
  /** Callback when toggle changes. */
  onSelectedChange?: (selected: ToggleSelected) => void
  /** Disable the right-side control and click handler. */
  disabled?: boolean
  /** Whether to show bottom divider. Default: true except for last item. */
  divider?: boolean
  /** Divider geometry mode forwarded to ListPhone. */
  dividerMode?: ListPhoneDividerMode
  /** Divider start inset forwarded to ListPhone. Numbers are converted to px by ListPhone. */
  dividerInsetStart?: number | string
  /** Divider end inset forwarded to ListPhone. Numbers are converted to px by ListPhone. */
  dividerInsetEnd?: number | string
  /** Click handler for the entire row. */
  onClick?: () => void
  /** Additional className on the ListPhone row element. */
  className?: string
}

export interface ListProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "title"> {
  /** Visual variant controlling border-radius, width, and section chrome. */
  variant?: ListVariant
  /** Items to render (simplified API). Use `children` for direct ListPhone composition. */
  items?: ListItem[]
  /** Children slot for direct ListPhone composition. When provided, items are ignored. */
  children?: ReactNode
  /** Section subtitle/header text (only rendered when variant="grouped"). */
  subtitle?: ReactNode
  /** Footnote/helper text below the card body (only rendered when variant="grouped"). */
  footnote?: ReactNode
  /** Theme variant. */
  theme?: "light" | "dark"
  /** @deprecated ListPhone height is resolved from each item's composition. */
  itemSize?: "S" | "M" | "L" | "XL" | "XXL"
  /** Additional className for the body/card element in every variant. */
  bodyClassName?: string
  /** Additional container className. */
  className?: string
}

// ============================================================
// Helpers
// ============================================================

/** Maps unified ListItemType to ListPhone's right prop. */
export function toListPhoneRight(type: ListItemType): ListPhoneRightType {
  const map: Record<ListItemType, ListPhoneRightType> = {
    switch: "Switch",
    navigate: "Arrow",
    dropdown: "Menu select",
    text: "Text",
    expand: "Expand",
    radio: "Radio",
    checkbox: "Checkbox",
    none: "None",
  }
  return map[type]
}

export function toToggleSelected(
  value: ToggleSelected | boolean | undefined,
): ToggleSelected {
  return value === true || value === "ON" ? "ON" : "OFF"
}

export function hasRenderableContent(value: ReactNode): boolean {
  if (value === null || value === undefined || value === false) return false
  if (typeof value === "string") return value.trim().length > 0
  if (Array.isArray(value)) return value.length > 0
  return true
}

/** Default item type per variant when not explicitly set. */
function defaultItemType(variant: ListVariant): ListItemType {
  return variant === "dropdown" ? "dropdown" : "switch"
}

function isLine1Left(left: ListPhoneLeftType): left is ListPhoneLine1LeftType {
  return (listPhoneLine1LeftTypes as readonly ListPhoneLeftType[]).includes(left)
}

function isLine2Left(left: ListPhoneLeftType): left is ListPhoneLine2LeftType {
  return (listPhoneLine2LeftTypes as readonly ListPhoneLeftType[]).includes(left)
}

function isLine3Left(left: ListPhoneLeftType): left is ListPhoneLine3LeftType {
  return (listPhoneLine3LeftTypes as readonly ListPhoneLeftType[]).includes(left)
}

function warnDeprecatedSize(name: "itemSize" | "item.size", value: unknown) {
  if (process.env.NODE_ENV !== "production" && value !== undefined) {
    console.warn(
      `[List] ${name} 已废弃且不会覆盖 ListPhone 组合矩阵；请移除该属性。`,
    )
  }
}

// ============================================================
// Component
// ============================================================

/**
 * Unified List block — rounded container with configurable list items.
 *
 * Supports three visual variants:
 * - `card`     — 328px, 16px border-radius (settings card style)
 * - `dropdown` — 12px border-radius (dropdown list style)
 * - `grouped`  — full-width section with optional subtitle + card + footnote
 *
 * Each item composes `ListPhone` internally. All variants support
 * controlled/uncontrolled toggle state, mixed line counts, and
 * mixed right-side control types.
 */
export function List({
  variant = "card",
  items,
  children,
  subtitle,
  footnote,
  theme = "light",
  itemSize,
  bodyClassName,
  className,
  ...rest
}: ListProps) {
  warnDeprecatedSize("itemSize", itemSize)

  const isGrouped = variant === "grouped"
  const hasSubtitle = hasRenderableContent(subtitle)
  const hasFootnote = hasRenderableContent(footnote)

  // Internal toggle state map keyed by item index (uncontrolled mode).
  const [internalState, setInternalState] = useState<
    Record<number, ToggleSelected>
  >(() => {
    const map: Record<number, ToggleSelected> = {}
    items?.forEach((item, i) => {
      map[i] = toToggleSelected(item.defaultSelected ?? item.selected)
    })
    return map
  })

  const renderItems = () => {
    if (children) return children
    if (!items || items.length === 0) return null

    return items.map((item, index) => {
      warnDeprecatedSize("item.size", item.size)

      const isLast = index === items.length - 1
      const showDivider = item.divider ?? !isLast
      const controlled = item.selected !== undefined
      const currentSelected = controlled
        ? toToggleSelected(item.selected)
        : (internalState[index] ?? "OFF")

      const handleChange = (next: ToggleSelected) => {
        if (!controlled) {
          setInternalState((prev) => ({ ...prev, [index]: next }))
        }
        item.onSelectedChange?.(next)
      }

      const itemType = item.type ?? defaultItemType(variant)
      const rightKind =
        item.right ??
        (item.rightSlot ? "None" : toListPhoneRight(itemType))
      const inferredLines =
        item.lines ??
        (hasRenderableContent(item.description)
          ? "3"
          : hasRenderableContent(item.subtitle)
            ? "2"
            : "1")
      const dividerMode = item.dividerMode ?? "content"
      const leftSlot =
        item.leftSlot ??
        (item.icon ? (
          <span className="list__item-icon" aria-hidden="true">
            {item.icon}
          </span>
        ) : undefined)

      if (
        process.env.NODE_ENV !== "production" &&
        item.leftSlot !== undefined &&
        item.leftSlotFootprint === undefined &&
        (item.left === undefined || item.left === "Text" || item.left === "None" || item.left === "默认")
      ) {
        console.warn(
          "[List] 自定义 item.leftSlot 应声明 leftSlotFootprint；" +
            "当前暂时使用 item.left 或 24dp_ic 兼容推导。",
        )
      }

      const leftSlotFootprint = leftSlot
        ? (item.leftSlotFootprint ?? item.left ?? "24dp_ic")
        : undefined
      const left = leftSlotFootprint ?? item.left ?? (item.leftIconName ? "24dp_ic" : undefined)

      const hasCompatibleLeft =
        left === undefined ||
        (inferredLines === "1" && isLine1Left(left)) ||
        (inferredLines === "2" && isLine2Left(left)) ||
        (inferredLines === "3" && isLine3Left(left))
      if (process.env.NODE_ENV !== "production" && !hasCompatibleLeft) {
        console.warn(
          `[List] left="${left}" 不适用于 lines="${inferredLines}"；已使用该行数的默认 leading。`,
        )
      }

      const key = item.key ?? index
      const listPhoneProps = {
        className: cn(
          isLast && "list__item--last",
          item.className,
        ),
        title: item.title,
        subtitle: item.subtitle,
        description: item.description,
        right: rightKind,
        rightText: item.value ?? "",
        rightSubtitle: item.rightSubtitle,
        rightBadgeText: item.rightBadgeText,
        rightImageSrc: item.rightImageSrc,
        rightImageAlt: item.rightImageAlt,
        rightIconGlyphs: item.rightIconGlyphs,
        rightSlot: item.rightSlot,
        leftIconName: item.leftIconName,
        leftIconSize: item.leftIconSize,
        leftIconColor: item.leftIconColor,
        leftIconBackground: item.leftIconBackground,
        leftIconRadius: item.leftIconRadius,
        leftSlot,
        leftSlotFootprint,
        leftText: item.leftText,
        leftBadgeText: item.leftBadgeText,
        leftSelected: item.leftSelected,
        defaultLeftSelected: item.defaultLeftSelected,
        onLeftSelectedChange: item.onLeftSelectedChange,
        rightSelected: currentSelected,
        defaultRightSelected: "OFF" as const,
        onRightSelectedChange: handleChange,
        onRightAction: item.onRightAction,
        onRightExpandedChange: item.onRightExpandedChange,
        rightExpanded: item.rightExpanded,
        rightDisabled: item.disabled,
        divider: showDivider,
        dividerMode,
        dividerInsetStart: item.dividerInsetStart,
        dividerInsetEnd: item.dividerInsetEnd,
        onClick: item.onClick,
      }

      if (inferredLines === "3") {
        return (
          <ListPhone
            key={key}
            {...listPhoneProps}
            行数="3"
            left={left !== undefined && isLine3Left(left) ? left : undefined}
          />
        )
      }

      if (inferredLines === "2") {
        return (
          <ListPhone
            key={key}
            {...listPhoneProps}
            行数="2"
            left={left !== undefined && isLine2Left(left) ? left : undefined}
          />
        )
      }

      return (
        <ListPhone
          key={key}
          {...listPhoneProps}
          行数="1"
          left={left !== undefined && isLine1Left(left) ? left : undefined}
        />
      )
    })
  }

  // Grouped variant: flatten root/body unless header or footnote needs a section wrapper.
  if (isGrouped) {
    const hasItemsList = Boolean(children) || Boolean(items?.length)

    if (!hasSubtitle && !hasFootnote) {
      return (
        <ListContainer
          {...rest}
          className={cn(
            "list",
            "list--grouped",
            "grouped-list-section",
            "list__body",
            "grouped-list-section__body",
            `list--${theme}`,
            bodyClassName,
            className,
          )}
          data-block="list"
          data-theme={theme}
          role={hasItemsList ? "list" : undefined}
        >
          {renderItems()}
        </ListContainer>
      )
    }

    return (
      <div
        {...rest}
        className={cn(
          "list",
          "list--grouped",
          "grouped-list-section",
          `list--${theme}`,
          className,
        )}
        data-block="list"
        data-theme={theme}
      >
        {hasSubtitle && (
          <div className="list__header grouped-list-section__header">
            {subtitle}
          </div>
        )}
        <ListContainer
          className={cn("list__body", "grouped-list-section__body", bodyClassName)}
          role={hasItemsList ? "list" : undefined}
        >
          {renderItems()}
        </ListContainer>
        {hasFootnote && (
          <p className="list__footnote grouped-list-section__footnote footnote-text">
            {footnote}
          </p>
        )}
      </div>
    )
  }

  // Card / dropdown variants: standalone container
  return (
    <ListContainer
      {...rest}
      className={cn(
        "list",
        `list--${variant}`,
        `list--${theme}`,
        bodyClassName,
        className,
      )}
      data-block="list"
      data-theme={theme}
    >
      {renderItems()}
    </ListContainer>
  )
}

List.displayName = "List"
