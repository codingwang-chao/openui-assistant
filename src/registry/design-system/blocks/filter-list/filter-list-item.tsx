import React from "react"
import { ListPhone } from "@/registry/design-system/components/Container/ListPhone"
import { cn } from "@/registry/design-system/lib/utils"
import "./filter-list.css"

/* ── Types ─── */

export interface FilterListItemData {
  /** 头像图 URL */
  avatarSrc?: string
  /** 头像 alt 文本 */
  avatarAlt?: string
  /** 主标题（如艺人名称） */
  title: string
  /** 是否展示底部分隔线 */
  showDivider?: boolean
}

export interface FilterListItemProps extends FilterListItemData {
  /** 点击回调 */
  onClick?: () => void
  /** 自定义类名 */
  className?: string
  /** 为索引栏等覆盖层预留的分隔线右侧 inset。 */
  dividerInsetEnd?: number | string
}

/* ── Sub-components ─── */

/* ── FilterListItem ─── */

export const FilterListItem: React.FC<FilterListItemProps> = ({
  avatarSrc,
  avatarAlt = "",
  title,
  showDivider = true,
  onClick,
  className,
  dividerInsetEnd,
}) => {
  const avatar = avatarSrc ? (
    <img
      src={avatarSrc}
      alt={avatarAlt || title}
      className="filter-list-item__avatar"
      style={{
        width: "48px",
        height: "48px",
        borderRadius: "50%",
        objectFit: "cover",
        flexShrink: 0,
      }}
    />
  ) : (
    <div
      className="filter-list-item__avatar-placeholder"
      style={{
        width: "48px",
        height: "48px",
        borderRadius: "50%",
        flexShrink: 0,
        backgroundColor: "var(--harmony-comp-background-tertiary)",
      }}
      aria-hidden="true"
    />
  )

  const titleNode = (
    <span
      className="filter-list-item__title flex-1 truncate min-w-0"
      style={{
        fontSize: "16px",
        fontWeight: 400,
        lineHeight: "22px",
        fontFamily: "HarmonyHeiTi, sans-serif",
        color: "var(--harmony-font-primary)",
      }}
    >
      {title}
    </span>
  )

  return (
    <ListPhone
      行数="1"
      left="48dp_ic"
      leftSlot={avatar}
      leftSlotFootprint="48dp_ic"
      right="None"
      title={titleNode}
      divider={showDivider}
      dividerMode={dividerInsetEnd === undefined ? "content" : "custom"}
      dividerInsetEnd={dividerInsetEnd}
      onClick={onClick}
      className={cn(
        "filter-list-item",
        onClick && "cursor-pointer active:bg-[var(--harmony-interactive-pressed)]",
        className,
      )}
    />
  )
}

FilterListItem.displayName = "FilterListItem"
