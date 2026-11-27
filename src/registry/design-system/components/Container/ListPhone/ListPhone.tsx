/* eslint-disable react-refresh/only-export-components */
import type { CSSProperties, HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from "react"

import { Button } from "@/registry/design-system/components/Controls/Button"
import { CheckBox } from "@/registry/design-system/components/Selection/CheckBox"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import type { HMSymbolIconName } from "@/registry/design-system/components/HMSymbolIcon/hmsymbol-icon.constants"
import { RadioPhone } from "@/registry/design-system/components/Selection/RadioPhone"
import { SwitchPhone } from "@/registry/design-system/components/Selection/SwitchPhone"
import { cn } from "@/registry/design-system/lib/utils"

import "./list-phone.css"

export const listPhoneLines = ["1", "2", "3"] as const
export const listPhoneSizes = ["S", "M", "L", "XL", "XXL"] as const

export const listPhoneLine1LeftTypes = [
  "Text",
  "Dot",
  "8dp_ic",
  "16dp_ic",
  "24dp_ic",
  "40dp_ic",
  "48dp_ic",
  "badge",
  "badge longest",
  "Switch",
  "None",
] as const

export const listPhoneLine2LeftTypes = [
  "Text",
  "Dot",
  "24dp_ic",
  "40dp_ic",
  "48dp_ic",
  "16dp_ic",
  "second_16dp_ic",
  "badge",
  "badge longest",
  "Switch",
  "None",
] as const

export const listPhoneLine3LeftTypes = [
  "默认",
  "Dot",
  "24dp_ic",
  "40dp_ic",
  "48dp_ic",
  "16dp_ic",
  "badge",
  "badge longest",
  "Switch",
  "None",
] as const

export const listPhoneLeftTypes = [
  "Text",
  "Dot",
  "8dp_ic",
  "16dp_ic",
  "24dp_ic",
  "40dp_ic",
  "48dp_ic",
  "badge",
  "badge longest",
  "Switch",
  "None",
  "默认",
  "second_16dp_ic",
] as const

export const listPhoneRightTypes = [
  "Menu select",
  "Text",
  "Arrow",
  "Radio",
  "Checkbox",
  "Switch",
  "Button",
  "Expand",
  "Icon",
  "2Icons",
  "8dp_ic",
  "image",
  "badge",
  "loading",
  "None",
] as const

export type ListPhoneLines = (typeof listPhoneLines)[number]
export type ListPhoneSize = (typeof listPhoneSizes)[number]
export type ListPhoneLine1LeftType = (typeof listPhoneLine1LeftTypes)[number]
export type ListPhoneLine2LeftType = (typeof listPhoneLine2LeftTypes)[number]
export type ListPhoneLine3LeftType = (typeof listPhoneLine3LeftTypes)[number]
export type ListPhoneLeftType = (typeof listPhoneLeftTypes)[number]
export type ListPhoneRightType = (typeof listPhoneRightTypes)[number]

export const listPhoneLeftOptionsByLines = {
  "1": listPhoneLine1LeftTypes,
  "2": listPhoneLine2LeftTypes,
  "3": listPhoneLine3LeftTypes,
} as const satisfies Record<ListPhoneLines, readonly ListPhoneLeftType[]>

type ToggleSelected = "OFF" | "ON"
export type ListPhoneDividerMode = "padding" | "content" | "full" | "custom"
type ListPhoneRightKind =
  | "menu-select"
  | "text"
  | "arrow"
  | "radio"
  | "checkbox"
  | "switch"
  | "button"
  | "expand"
  | "icon"
  | "icon-arrow"
  | "two-icons"
  | "image"
  | "badge"
  | "loading"
  | "none"

/**
 * Stable row configuration that composite components may forward to ListPhone.
 * It intentionally excludes DOM attributes and `行数`, which remain owned by
 * the component root and its line-count discriminated union.
 */
export interface ListPhoneItemConfig {
  /**
   * Declares the expected design-system size. The rendered size is always
   * resolved from the line/leading/right composition; a conflicting value is
   * warned about in development and never overrides that composition.
   */
  尺寸?: "S" | "M" | "L" | "XL" | "XXL"
  right?: ListPhoneRightType
  title?: ReactNode
  subtitle?: ReactNode
  /** Third text line rendered only when `行数="3"`; falls back to `subtitle` text if omitted. */
  description?: ReactNode
  rightText?: ReactNode
  rightSubtitle?: ReactNode
  rightSelected?: ToggleSelected | boolean
  defaultRightSelected?: ToggleSelected | boolean
  onRightSelectedChange?: (selected: ToggleSelected) => void
  onRightAction?: () => void
  onRightExpandedChange?: (expanded: boolean) => void
  rightDisabled?: boolean
  rightExpanded?: boolean
  rightBadgeText?: ReactNode
  rightImageSrc?: string
  rightImageAlt?: string
  rightIconGlyphs?: readonly HMSymbolIconName[]
  leftText?: ReactNode
  leftBadgeText?: ReactNode
  leftSelected?: ToggleSelected | boolean
  defaultLeftSelected?: ToggleSelected | boolean
  onLeftSelectedChange?: (selected: ToggleSelected) => void
  leftIconName?: HMSymbolIconName
  /** Overrides the rendered HM Symbol glyph size for built-in left icon variants. */
  leftIconSize?: number
  /** Token or CSS color for built-in left icon glyphs. Prefer Harmony CSS variables. */
  leftIconColor?: string
  /** Token or CSS color for built-in left icon containers. Prefer Harmony CSS variables. */
  leftIconBackground?: string
  /** Border radius override for built-in left icon containers. */
  leftIconRadius?: number | string
  /** Custom left content slot. When provided, replaces the left addon area entirely. */
  leftSlot?: ReactNode
  /**
   * Required layout footprint for a custom left slot. It becomes the single
   * source of truth for row-height resolution and divider geometry.
   * Legacy callers may temporarily fall back to `left`.
   */
  leftSlotFootprint?: ListPhoneLeftType
  /**
   * Custom right content slot. When provided, replaces the right controls area entirely,
   * except for `right="Icon"`, which always renders its prescribed internal icon variant.
   */
  rightSlot?: ReactNode
  /**
   * Whole-row custom content. When provided, replaces the __main area content
   * (skips title/subtitle/right), but the row container, height, and divider
   * still come from ListPhone — so divider geometry stays consistent with
   * every other row. Use for sliders, steppers, or any composite row that
   * does not fit the "left icon + title + right control" structure.
   */
  contentSlot?: ReactNode
  /**
   * Whether to render the bottom 1px divider. Defaults to `true` for backward
   * compatibility. Set to `false` on the last item of a multi-row list to avoid
   * drawing a divider below the final row.
   */
  divider?: boolean
  /** Controls where the row divider starts and ends. Defaults to content so it follows the text column. */
  dividerMode?: ListPhoneDividerMode
  /** Custom divider start inset. Numbers are converted to px. */
  dividerInsetStart?: number | string
  /** Custom divider end inset. Numbers are converted to px. */
  dividerInsetEnd?: number | string
  onClick?: () => void
}

// 按行数区分的 Props 变体 —— 使用 Discriminated Union 实现编译时类型安全
interface ListPhoneBaseProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "title" | "onClick">,
    ListPhoneItemConfig {}

// 1行模式 —— left 支持 8dp_ic（小图标）
interface ListPhoneLine1Props extends ListPhoneBaseProps {
  行数?: "1"
  left?: ListPhoneLine1LeftType
}

// 2行模式 —— left 支持 second_16dp_ic（双图标）
interface ListPhoneLine2Props extends ListPhoneBaseProps {
  行数: "2"
  left?: ListPhoneLine2LeftType
}

// 3行模式 —— left 使用 "默认" 代替 "Text"
interface ListPhoneLine3Props extends ListPhoneBaseProps {
  行数: "3"
  left?: ListPhoneLine3LeftType
}

// 联合类型 —— 根据 行数 的值自动收窄 left 的类型
export type ListPhoneProps = ListPhoneLine1Props | ListPhoneLine2Props | ListPhoneLine3Props

const DEFAULT_RIGHT_GLYPHS: readonly HMSymbolIconName[] = ["gearshape", "bookmark"]
const DEFAULT_LEFT_ICON: HMSymbolIconName = "gearshape"

const LIST_PHONE_SIZE_RANK = {
  S: 0,
  M: 1,
  L: 2,
  XL: 3,
  XXL: 4,
} as const satisfies Record<ListPhoneSize, number>

const LIST_PHONE_RIGHT_MIN_SIZE: Partial<Record<ListPhoneRightKind, ListPhoneSize>> = {
  button: "M",
  image: "L",
}

/**
 * The row height is a composition contract, not a page-level density override.
 * Right-side image and button are the only right variants that affect the
 * resolved size. All other right variants preserve the leading/text mapping.
 */
function resolveBaseSize({
  lines,
  left,
}: {
  lines: ListPhoneLines
  left: ListPhoneLeftType
}): ListPhoneSize {
  if (lines === "3") return "XXL"

  if (lines === "2") {
    return [
      "48dp_ic",
      "16dp_ic",
      "badge",
      "badge longest",
      "Switch",
    ].includes(left)
      ? "XL"
      : "L"
  }

  if (left === "Text") return "S"
  if (left === "48dp_ic") return "L"
  return "M"
}

function maxListPhoneSize(first: ListPhoneSize, second: ListPhoneSize): ListPhoneSize {
  return LIST_PHONE_SIZE_RANK[first] >= LIST_PHONE_SIZE_RANK[second] ? first : second
}

/**
 * Resolves the final row tier from the base line/leading composition and the
 * trailing content's minimum tier. Trailing content may raise a tier, but it
 * can never compress a taller base composition.
 */
function resolveListPhoneSize({
  lines,
  left,
  rightKind,
}: {
  lines: ListPhoneLines
  left: ListPhoneLeftType
  rightKind: ListPhoneRightKind
}): ListPhoneSize {
  return maxListPhoneSize(
    resolveBaseSize({ lines, left }),
    LIST_PHONE_RIGHT_MIN_SIZE[rightKind] ?? "S",
  )
}

function ListPhone({
  行数: lines = "1",
  尺寸: size,
  right: rightType = "Menu select",
  left: rawLeft,
  title = "Single list",
  subtitle,
  description,
  rightText,
  rightSubtitle,
  rightSelected,
  defaultRightSelected = "ON",
  onRightSelectedChange,
  onRightAction,
  onRightExpandedChange,
  rightDisabled = false,
  rightExpanded = false,
  rightBadgeText = "New",
  rightImageSrc,
  rightImageAlt = "",
  rightIconGlyphs = DEFAULT_RIGHT_GLYPHS,
  leftText = "A",
  leftBadgeText = "1",
  leftSelected,
  defaultLeftSelected = "ON",
  onLeftSelectedChange,
  leftIconName = DEFAULT_LEFT_ICON,
  leftIconSize,
  leftIconColor,
  leftIconBackground,
  leftIconRadius,
  leftSlot,
  leftSlotFootprint,
  rightSlot,
  contentSlot,
  divider = true,
  dividerMode = "content",
  dividerInsetStart,
  dividerInsetEnd,
  className,
  style,
  onClick,
  role,
  tabIndex,
  onKeyDown,
  ...props
}: ListPhoneProps) {
  const left: ListPhoneLeftType = leftSlot != null
    ? (leftSlotFootprint ?? rawLeft ?? "24dp_ic")
    : (rawLeft ?? getDefaultLeft(lines))

  // 运行时校验：确保 left 值与行数兼容（开发环境）
  if (process.env.NODE_ENV === "development") {
    validateLeftForLines(lines, left)

    if (
      leftSlot != null &&
      leftSlotFootprint === undefined &&
      (rawLeft === undefined || getLeftAddonWidth(rawLeft) === 0)
    ) {
      console.warn(
        "[ListPhone] 自定义 leftSlot 应声明 leftSlotFootprint；" +
          "当前暂时使用 left 或 24dp_ic 兼容推导。",
      )
    }

    if (
      leftSlot != null &&
      leftSlotFootprint !== undefined &&
      rawLeft !== undefined &&
      rawLeft !== leftSlotFootprint
    ) {
      console.warn(
        `[ListPhone] left="${rawLeft}" 与 leftSlotFootprint="${leftSlotFootprint}" 冲突；` +
          "已使用 leftSlotFootprint。",
      )
    }
  }

  const rightKind = getRightKind(rightType)
  const resolvedSize = resolveListPhoneSize({ lines, left, rightKind })

  if (process.env.NODE_ENV === "development" && size !== undefined && size !== resolvedSize) {
    console.warn(
      `[ListPhone] 尺寸="${size}" 与 行数="${lines}"、left="${left}"、right="${rightType}" ` +
        `的规格矩阵不匹配；已使用 "${resolvedSize}"。`
    )
  }
  const hasCustomRightSlot = rightSlot != null && rightKind !== "icon"
  const isExpandable = rightKind === "expand"
  const hasLeftAddon = leftSlot != null || (left !== "Text" && left !== "None" && left !== "默认")
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)

    if (event.defaultPrevented || event.currentTarget !== event.target) {
      return
    }

    if ((event.key === "Enter" || event.key === " ") && onClick) {
      event.preventDefault()
      onClick()
    }
  }

  const leftAddon =
    leftSlot != null ? (
      <span
        className="list-phone__left-addon list-phone__left-slot"
        data-list-phone-left-kind="custom"
      >
        {leftSlot}
      </span>
    ) : (
      renderLeftAddon({
        defaultLeftSelected,
        left,
        leftBadgeText,
        leftIconName,
        leftIconSize,
        leftSelected,
        leftText,
        onLeftSelectedChange,
      })
    )

  const rootStyle = {
    ...style,
    "--list-left-addon-width": `${getLeftAddonWidth(left)}px`,
    "--list-left-addon-gap": hasLeftAddon ? "12px" : "0px",
    ...(leftIconColor !== undefined ? { "--list-left-icon-color": leftIconColor } : null),
    ...(leftIconBackground !== undefined
      ? { "--list-left-icon-background": leftIconBackground }
      : null),
    ...(leftIconRadius !== undefined
      ? { "--list-left-icon-radius": toCssLength(leftIconRadius) }
      : null),
    ...(dividerInsetStart !== undefined
      ? { "--list-divider-inset-start": toCssLength(dividerInsetStart) }
      : null),
    ...(dividerInsetEnd !== undefined
      ? { "--list-divider-inset-end": toCssLength(dividerInsetEnd) }
      : null),
  } as CSSProperties

  return (
    <div
      role={role ?? (onClick ? "button" : "listitem")}
      tabIndex={tabIndex ?? (onClick ? 0 : undefined)}
      className={cn(
        "list-phone",
        `list-phone--lines-${lines}`,
        `list-phone--right-${rightKind}`,
        hasLeftAddon && "list-phone--with-left-addon",
        className,
      )}
      style={rootStyle}
      data-component="ListPhone"
      data-lines={lines}
      data-left={left}
      data-right={rightType}
      data-right-kind={rightKind}
      data-divider={divider ? "show" : "hide"}
      data-divider-mode={dividerMode}
      data-content-slot={contentSlot != null ? "true" : undefined}
      data-size={resolvedSize}
      data-requested-size={size ?? null}
      aria-expanded={isExpandable ? rightExpanded : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {contentSlot == null ? leftAddon : null}
      <div className="list-phone__main" data-list-phone-region="main">
        {contentSlot != null ? (
          contentSlot
        ) : (
          <>
            {renderTextBlock({ description, lines, subtitle, title })}
            {hasCustomRightSlot
              ? rightSlot
              : renderRightContent({
                  rightBadgeText,
                  defaultRightSelected,
                  onRightAction,
                  onRightExpandedChange,
                  onRightSelectedChange,
                  rightDisabled,
                  rightExpanded,
                  rightIconGlyphs,
                  rightImageAlt,
                  rightImageSrc,
                  rightKind,
                  rightSelected,
                  rightSubtitle,
                  rightText,
                })}
          </>
        )}
      </div>
    </div>
  )
}

function renderTextBlock({
  description,
  lines,
  subtitle,
  title,
}: {
  description?: ReactNode
  lines: ListPhoneLines
  subtitle?: ReactNode
  title: ReactNode
}) {
  return (
    <div className="list-phone__content list-phone__left" data-list-phone-region="content">
      <span className="list-phone__title" data-list-phone-line="title">
        {title}
      </span>
      {lines !== "1" && subtitle ? (
        <span className="list-phone__subtitle" data-list-phone-line="subtitle">
          {subtitle}
        </span>
      ) : null}
      {lines === "3" && description ? (
        <span className="list-phone__description" data-list-phone-line="description">
          {description}
        </span>
      ) : null}
    </div>
  )
}

function renderLeftAddon({
  defaultLeftSelected,
  left,
  leftBadgeText,
  leftIconName,
  leftIconSize,
  leftSelected,
  leftText,
  onLeftSelectedChange,
}: {
  defaultLeftSelected: ToggleSelected | boolean
  left: ListPhoneLeftType
  leftBadgeText: ReactNode
  leftIconName: HMSymbolIconName
  leftIconSize?: number
  leftSelected?: ToggleSelected | boolean
  leftText: ReactNode
  onLeftSelectedChange?: (selected: ToggleSelected) => void
}) {
  if (left === "Text" || left === "None" || left === "默认") {
    return null
  }

  if (left === "Dot") {
    return (
      <span className="list-phone__left-addon" data-list-phone-left-kind="dot" aria-hidden="true">
        <span className="list-phone__dot" />
      </span>
    )
  }

  if (left === "badge" || left === "badge longest") {
    return (
      <span className="list-phone__left-addon" data-list-phone-left-kind="badge">
        <ListPhoneBadge>{left === "badge longest" ? "Badge" : leftBadgeText}</ListPhoneBadge>
      </span>
    )
  }

  if (left === "Switch") {
    return (
      <span
        className="list-phone__left-addon list-phone__control-wrap"
        data-list-phone-left-kind="switch"
        onClick={(event) => event.stopPropagation()}
      >
        <SwitchPhone
          Selected={leftSelected === undefined ? undefined : toToggleSelected(leftSelected)}
          defaultSelected={toToggleSelected(defaultLeftSelected)}
          onValueChange={onLeftSelectedChange}
          aria-label="Left switch"
        />
      </span>
    )
  }

  const iconSize = getLeftIconSize(left)
  const isMiniIcon = iconSize <= 16

  return (
    <span
      className={cn(
        "list-phone__left-addon",
        "list-phone__left-icon",
        isMiniIcon && "list-phone__left-icon--mini",
      )}
      data-list-phone-left-kind="icon"
      data-list-phone-left-size={iconSize}
      aria-hidden="true"
    >
      {isMiniIcon ? (
        <span className="list-phone__mini-mark">{leftText}</span>
      ) : (
        <HMSymbolIcon name={leftIconName} size={leftIconSize ?? Math.min(iconSize, 24)} />
      )}
    </span>
  )
}

function renderRightContent({
  rightBadgeText,
  defaultRightSelected,
  onRightAction,
  onRightExpandedChange,
  onRightSelectedChange,
  rightDisabled,
  rightExpanded,
  rightIconGlyphs,
  rightImageAlt,
  rightImageSrc,
  rightKind,
  rightSelected,
  rightSubtitle,
  rightText,
}: {
  rightBadgeText: ReactNode
  defaultRightSelected: ToggleSelected | boolean
  onRightAction?: () => void
  onRightExpandedChange?: (expanded: boolean) => void
  onRightSelectedChange?: (selected: ToggleSelected) => void
  rightDisabled: boolean
  rightExpanded: boolean
  rightIconGlyphs: readonly HMSymbolIconName[]
  rightImageAlt: string
  rightImageSrc?: string
  rightKind: ListPhoneRightKind
  rightSelected?: ToggleSelected | boolean
  rightSubtitle?: ReactNode
  rightText: ReactNode
}) {
  const selected = rightSelected === undefined ? undefined : toToggleSelected(rightSelected)
  const defaultSelected = toToggleSelected(defaultRightSelected)
  const triggerRightAction = () => {
    onRightAction?.()
  }
  const triggerExpand = () => {
    onRightExpandedChange?.(!rightExpanded)
    onRightAction?.()
  }

  return (
    <div className="list-phone__right" data-list-phone-region="right">
      {(() => {
        switch (rightKind) {
          case "menu-select":
            return (
              <ActionWrap
                ariaLabel="Open menu"
                disabled={rightDisabled}
                onAction={onRightAction ? triggerRightAction : undefined}
              >
                <RightText value={rightText} />
                <Chevron direction="down" label="Open menu" />
              </ActionWrap>
            )
          case "text":
            return <RightText value={rightText} />
          case "arrow":
            return (
              <ActionWrap
                ariaLabel="Open details"
                disabled={rightDisabled}
                onAction={onRightAction ? triggerRightAction : undefined}
              >
                {hasRenderableContent(rightText) ? <RightText value={rightText} /> : null}
                <Chevron direction="right" label="Open details" />
              </ActionWrap>
            )
          case "radio":
            return (
              <ControlWrap>
                <RadioPhone
                  Selected={selected}
                  defaultSelected={defaultSelected}
                  disabled={rightDisabled}
                  onValueChange={onRightSelectedChange}
                  aria-label="Select row"
                />
              </ControlWrap>
            )
          case "checkbox":
            return (
              <ControlWrap>
                <CheckBox
                  Selected={selected}
                  defaultSelected={defaultSelected}
                  disabled={rightDisabled}
                  onClick={onRightSelectedChange}
                  aria-label="Check row"
                />
              </ControlWrap>
            )
          case "switch":
            return (
              <ControlWrap>
                <SwitchPhone
                  Selected={selected}
                  defaultSelected={defaultSelected}
                  disabled={rightDisabled}
                  onValueChange={onRightSelectedChange}
                  aria-label="Toggle row"
                />
              </ControlWrap>
            )
          case "button":
            return (
              <ControlWrap>
                <Button
                  尺寸="Small"
                  类型="Normal"
                  状态={rightDisabled ? "Disabled" : "Enabled"}
                  onClick={onRightAction}
                  aria-label={String(rightText || "Action")}
                >
                  {hasRenderableContent(rightText) ? rightText : undefined}
                </Button>
              </ControlWrap>
            )
          case "expand":
            return (
              <ActionWrap
                ariaExpanded={rightExpanded}
                ariaLabel={rightExpanded ? "Collapse row" : "Expand row"}
                disabled={rightDisabled}
                onAction={onRightExpandedChange || onRightAction ? triggerExpand : undefined}
              >
                <span className="list-phone__right-two-line">
                  <RightText value={rightText} />
                  <span className="list-phone__right-subtext">
                    {rightSubtitle ?? "More detail"}
                  </span>
                </span>
                <Chevron direction={rightExpanded ? "up" : "right"} label={rightExpanded ? "Collapse row" : "Expand row"} />
              </ActionWrap>
            )
          case "icon":
            return (
              <ActionWrap
                ariaLabel="Icon action"
                disabled={rightDisabled}
                onAction={onRightAction ? triggerRightAction : undefined}
              >
                <span className="list-phone__icon-set">
                  <HMSymbolIcon name={rightIconGlyphs[0] ?? "gearshape"} size={24} />
                </span>
              </ActionWrap>
            )
          case "icon-arrow":
            return (
              <ActionWrap
                ariaLabel="Open details"
                disabled={rightDisabled}
                onAction={onRightAction ? triggerRightAction : undefined}
              >
                <span className="list-phone__icon-set">
                  <HMSymbolIcon name={rightIconGlyphs[0] ?? "gearshape"} size={24} />
                </span>
                <Chevron direction="right" label="Open details" />
              </ActionWrap>
            )
          case "two-icons":
            return (
              <ActionWrap
                ariaLabel="Icon actions"
                disabled={rightDisabled}
                onAction={onRightAction ? triggerRightAction : undefined}
              >
                <span className="list-phone__icon-set">
                  {rightIconGlyphs.slice(0, 2).map((glyph, index) => (
                    <HMSymbolIcon key={index} name={glyph} size={24} />
                  ))}
                </span>
              </ActionWrap>
            )
          case "image":
            return <RightImage alt={rightImageAlt} src={rightImageSrc} />
          case "badge":
            return (
              <ActionWrap
                ariaLabel="Open details"
                disabled={rightDisabled}
                onAction={onRightAction ? triggerRightAction : undefined}
              >
                <ListPhoneBadge>{rightBadgeText}</ListPhoneBadge>
                <Chevron direction="right" label="Open details" />
              </ActionWrap>
            )
          case "loading":
            return <span className="list-phone__spinner" aria-label="Loading" role="status" />
          case "none":
            return null
        }
      })()}
    </div>
  )
}

function RightText({ value }: { value: ReactNode }) {
  return (
    <span className="list-phone__right-text" data-list-phone-right-text="true">
      {value}
    </span>
  )
}

function Chevron({
  direction,
  label,
}: {
  direction: "right" | "down" | "up"
  label: string
}) {
  if (direction === "down") {
    return (
      <span className="list-phone__chevron" aria-label={label} role="img" style={{ color: "var(--harmony-icon-tertiary)" }}>
        <HMSymbolIcon name="arrowtriangle_down_fill" size={14} />
      </span>
    )
  }

  if (direction === "up") {
    return (
      <span className="list-phone__chevron" aria-label={label} role="img">
        <HMSymbolIcon name="arrowtriangle_up_fill" size={14} />
      </span>
    )
  }

  return (
    <span className="list-phone__chevron list-phone__chevron--arrow" aria-label={label} role="img">
      <HMSymbolIcon name="chevron_right" size={24} style={{ width: 12 }} />
    </span>
  )
}

function ControlWrap({ children }: { children: ReactNode }) {
  return (
    <span
      className="list-phone__control-wrap"
      data-list-phone-control="true"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {children}
    </span>
  )
}

function ActionWrap({
  ariaExpanded,
  ariaLabel,
  children,
  disabled = false,
  onAction,
}: {
  ariaExpanded?: boolean
  ariaLabel: string
  children: ReactNode
  disabled?: boolean
  onAction?: () => void
}) {
  const interactive = Boolean(onAction) && !disabled
  const handleClick = (event: MouseEvent<HTMLSpanElement>) => {
    if (!onAction && !disabled) {
      return
    }

    event.stopPropagation()
    if (interactive) {
      onAction?.()
    }
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (!interactive || (event.key !== "Enter" && event.key !== " ")) {
      return
    }

    event.stopPropagation()
    event.preventDefault()
    onAction?.()
  }

  return (
    <span
      aria-disabled={disabled || undefined}
      aria-expanded={ariaExpanded}
      aria-label={ariaLabel}
      className="list-phone__action-wrap"
      data-list-phone-action={interactive ? "true" : "false"}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
    >
      {children}
    </span>
  )
}

function ListPhoneBadge({ children }: { children: ReactNode }) {
  return <span className="list-phone__badge">{children}</span>
}

function RightImage({ alt, src }: { alt: string; src?: string }) {
  if (src) {
    return <img className="list-phone__image" src={src} alt={alt} />
  }

  return (
    <span className="list-phone__image list-phone__image--placeholder" role="img" aria-label={alt || "Image"}>
      <HMSymbolIcon name="picture_fill" size={18} />
    </span>
  )
}

function getRightKind(rightType: ListPhoneRightType): ListPhoneRightKind {
  switch (rightType) {
    case "Menu select":
      return "menu-select"
    case "Text":
      return "text"
    case "Arrow":
      return "arrow"
    case "Radio":
      return "radio"
    case "Checkbox":
      return "checkbox"
    case "Switch":
      return "switch"
    case "Button":
      return "button"
    case "Expand":
      return "expand"
    case "Icon":
      return "icon"
    case "8dp_ic":
      return "icon-arrow"
    case "2Icons":
      return "two-icons"
    case "image":
      return "image"
    case "badge":
      return "badge"
    case "loading":
      return "loading"
    case "None":
      return "none"
  }
}

function getLeftIconSize(left: ListPhoneLeftType) {
  switch (left) {
    case "8dp_ic":
      return 8
    case "16dp_ic":
    case "second_16dp_ic":
      return 16
    case "24dp_ic":
      return 24
    case "40dp_ic":
      return 40
    case "48dp_ic":
      return 48
    default:
      return 24
  }
}

function getLeftAddonWidth(left: ListPhoneLeftType) {
  if (left === "Text" || left === "None" || left === "默认") {
    return 0
  }

  if (left === "Dot") {
    return 8
  }

  if (left === "badge") {
    return 18
  }

  if (left === "badge longest") {
    return 46
  }

  if (left === "Switch") {
    return 40
  }

  return getLeftIconSize(left)
}

function toCssLength(value: number | string) {
  return typeof value === "number" ? `${value}px` : value
}

function toToggleSelected(value: ToggleSelected | boolean): ToggleSelected {
  return value === true || value === "ON" ? "ON" : "OFF"
}

function hasRenderableContent(value: ReactNode) {
  if (value === null || value === undefined || value === false) {
    return false
  }

  if (typeof value === "string") {
    return value.trim().length > 0
  }

  if (Array.isArray(value)) {
    return value.length > 0
  }

  return true
}

function getDefaultLeft(lines: ListPhoneLines): ListPhoneLeftType {
  return lines === "3" ? "默认" : "Text"
}

function validateLeftForLines(lines: ListPhoneLines, left: ListPhoneLeftType): void {
  if (!isValidLeftForLines(lines, left)) {
    const valid = listPhoneLeftOptionsByLines[lines]
    console.warn(
      `[ListPhone] left="${left}" 在行数="${lines}" 下不可用。` +
      `该行数支持的值为: ${valid.join(", ")}`
    )
  }
}

function isValidLeftForLines(lines: ListPhoneLines, left: ListPhoneLeftType): boolean {
  const valid = listPhoneLeftOptionsByLines[lines] as readonly ListPhoneLeftType[]
  return valid.includes(left)
}

export { ListPhone, isValidLeftForLines, resolveListPhoneSize }
