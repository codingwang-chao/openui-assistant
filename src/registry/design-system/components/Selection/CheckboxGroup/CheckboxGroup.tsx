import { useState, useCallback, useMemo } from "react"
import type { MouseEvent } from "react"

import { cn } from "@/registry/design-system/lib/utils"
import { CheckBox } from "@/registry/design-system/components/Selection/CheckBox"

/* ── Variant enums (aligned with get_node_dsl variantOptions) ──────── */

const checkboxGroupHyperlinks = ["OFF", "ON"] as const
type CheckboxGroupHyperlink = (typeof checkboxGroupHyperlinks)[number]

const checkboxGroupStates = ["Default", "Hover", "Pressed", "Focus"] as const
type CheckboxGroupState = (typeof checkboxGroupStates)[number]

/* ── Item interface ────────────────────────────────────────────────── */

interface CheckboxGroupItem {
  /** 主文本标签（DSL 🔤Text 节点） */
  标签: string
  /** 唯一标识值 */
  值: string
  /** 超链接文本（DSL Hyperlink=ON 时右侧蓝色文字），undefined 表示 Hyperlink=OFF */
  超链接?: string
  /** 是否选中 */
  选中?: boolean
  /** 是否禁用 */
  禁用?: boolean
}

/* ── Props ─────────────────────────────────────────────────────────── */

interface CheckboxGroupProps {
  /** 选项列表（每项对应一组 CheckBox + 标签 + 可选超链接） */
  选项: CheckboxGroupItem[]
  /** 超链接显隐控制（DSL Hyperlink 属性）：OFF = 全部隐藏，ON = 有超链接的项显示，默认根据选项自动判断 */
  Hyperlink?: CheckboxGroupHyperlink
  /** 当前项交互状态（DSL 状态 属性） */
  状态?: CheckboxGroupState
  /** 选中项变更回调 */
  选中变更?: (项: CheckboxGroupItem, 已选: boolean) => void
  /** 超链接点击回调 */
  超链接点击?: (项: CheckboxGroupItem) => void
  className?: string
}

/* ── Component ─────────────────────────────────────────────────────── */

function CheckboxGroup({
  选项,
  Hyperlink,
  状态 = "Default",
  选中变更,
  超链接点击,
  className,
}: CheckboxGroupProps) {
  /* Hyperlink effective value: prop → auto-detect from items */
  const effectiveHyperlink: CheckboxGroupHyperlink =
    Hyperlink ?? (选项.some((项) => 项.超链接 !== undefined) ? "ON" : "OFF")
  /* ── Internal checked state (uncontrolled) ────────────────────────── */
  const [internalChecked, setInternalChecked] = useState<Set<string>>(
    () => new Set(选项.filter((项) => 项.选中).map((项) => 项.值)),
  )

  /* Merge initial 选中 from props on first render; subsequent clicks
     update internal state so the checkbox visually toggles immediately. */
  const checkedSet = useMemo(
    () => {
      const set = new Set(internalChecked)
      // Sync any prop-level 选中 that may have been explicitly set
      for (const 项 of 选项) {
        if (项.选中 !== undefined && 项.选中) set.add(项.值)
      }
      return set
    },
    [选项, internalChecked],
  )

  const handleItemClick = useCallback(
    (item: CheckboxGroupItem) => {
      if (item.禁用) return
      const currentlyChecked = checkedSet.has(item.值)
      const next = !currentlyChecked

      // Update internal state immediately for visual toggle
      setInternalChecked((prev) => {
        const nextSet = new Set(prev)
        if (next) {
          nextSet.add(item.值)
        } else {
          nextSet.delete(item.值)
        }
        return nextSet
      })

      选中变更?.(item, next)
    },
    [选中变更, checkedSet],
  )

  const handleHyperlinkClick = useCallback(
    (e: MouseEvent, item: CheckboxGroupItem) => {
      e.stopPropagation()
      if (item.禁用) return
      超链接点击?.(item)
    },
    [超链接点击],
  )

  /* ── Row-level state class ─────────────────────────────────────── */
  const stateBgClass: Record<CheckboxGroupState, string> = {
    Default: "",
    Hover: "bg-[var(--harmony-comp-background-tertiary)]",
    Pressed: "bg-[var(--harmony-interactive-click)]",
    Focus: "ring-2 ring-[var(--harmony-brand)] ring-inset",
  }

  /* When 状态 is Default, enable interactive :active (pressed bg).
     When forced to a specific state via prop, disable interactive active. */
  const isInteractive = 状态 === "Default"

  return (
    <div
      className={cn("flex flex-col", className)}
      role="group"
      aria-label="复选框组"
    >
      {选项.map((项) => {
        const hyperlinkOn = effectiveHyperlink === "ON" && 项.超链接 !== undefined
        const isDisabled = 项.禁用

        return (
          <div
            key={项.值}
            className={cn(
              "flex flex-row items-center gap-3 py-3 px-0 rounded-lg select-none transition-colors min-h-[48px] w-[328px]",
              /* Hyperlink=OFF: row-level state bg + interactive active */
              !hyperlinkOn && stateBgClass[状态],
              !hyperlinkOn && isInteractive && "active:bg-[var(--harmony-interactive-click)]",
              isDisabled && "opacity-40 pointer-events-none",
            )}
            role="checkbox"
            aria-checked={checkedSet.has(项.值)}
            aria-disabled={isDisabled}
          >
            {/* CheckBox 24×24 (DSL CheckBox-Phone INSTANCE) */}
            <CheckBox
              type="phone"
              Selected={checkedSet.has(项.值) ? "ON" : "OFF"}
              状态={isDisabled ? "Disabled" : "Enabled"}
              onClick={() => handleItemClick(项)}
            />

            {/* 文本区域 (DSL: 画板, autoLayout horizontal, primary text + optional link) */}
            <div
              className="flex-1 flex flex-row items-center min-w-0 gap-0 cursor-pointer"
              onClick={() => handleItemClick(项)}
              tabIndex={isDisabled ? -1 : 0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  handleItemClick(项)
                }
              }}
            >
              {/* 主标签 (DSL 🔤Text, font_primary, 14px, truncate) */}
              <span
                className={cn(
                  "text-sm leading-[19px] truncate",
                  "text-[var(--harmony-font-primary)]",
                )}
              >
                {项.标签}
              </span>

              {/* 超链接文本 (DSL Hyperlink=ON, font_emphasize, 14px) */}
              {hyperlinkOn && (
                <button
                  type="button"
                  className={cn(
                    "flex-shrink-0 text-sm leading-[19px] rounded-[2px]",
                    "text-[var(--harmony-font-emphasize)]",
                    "focus:outline-none",
                    /* Hyperlink=ON Hover/Pressed: bg only on link text (DSL 画板 2, Light/comp_background_tertiary or Light/interactive_click) */
                    状态 === "Hover" && "bg-[var(--harmony-comp-background-tertiary)]",
                    状态 === "Pressed" && "bg-[var(--harmony-interactive-click)]",
                    isInteractive && "active:bg-[var(--harmony-interactive-click)]",
                    /* Hyperlink=ON Focus: blue border pill around link text (DSL 画板 4, strokeWeight:2, cornerRadius:3) */
                    状态 === "Focus" && "ring-2 ring-[var(--harmony-brand)] rounded-[3px] px-0.5 py-[1.5px]",
                  )}
                  onClick={(e) => handleHyperlinkClick(e, 项)}
                  tabIndex={isDisabled ? -1 : 0}
                >
                  {项.超链接}
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export { CheckboxGroup, checkboxGroupHyperlinks, checkboxGroupStates }
export type {
  CheckboxGroupProps,
  CheckboxGroupItem,
  CheckboxGroupHyperlink,
  CheckboxGroupState,
}
