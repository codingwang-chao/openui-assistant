import type { HTMLAttributes, ReactNode } from "react"

import { cn } from "@/registry/design-system/lib/utils"
import { Select } from "@/registry/design-system/components/Controls/Select"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import "@/registry/design-system/styles/harmony-heiti-fallback.css"

import "./subheader.css"

/* ── Variant Constants — matched to Pixso Left (5335:273) / Right (5335:440) ── */

const subheaderLeftTypes = ["2line", "title", "text", "Spinner"] as const
const subheaderRightTypes = ["arrow up", "icon", "text", "arrow"] as const
const subheaderStates = ["Enabled", "Disabled"] as const

type SubHeaderLeftType = (typeof subheaderLeftTypes)[number]
type SubHeaderRightType = (typeof subheaderRightTypes)[number]
type SubHeaderState = (typeof subheaderStates)[number]

/* ── Props ── */

interface SubHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** 左侧类型:
   *  2line    = 标题(18px Bold) + 副标题(14px Medium)   — Pixso .left/2line
   *  title    = 单行标题(18px Bold)                      — Pixso .left/Title
   *  text     = 副标题样式单行(14px Medium)              — Pixso .left/Text
   *  Spinner  = Select 下拉组件                       — Pixso .left/Spinner
   */
  左侧类型?: SubHeaderLeftType
  /** 右侧类型: arrow up(上箭头) | icon(图标组) | text(纯文本) | arrow(文本+箭头) */
  右侧类型?: SubHeaderRightType
  /** 是否显示右侧: False | True */
  right?: boolean
  状态?: SubHeaderState
  /** 主标题 */
  标题?: string
  /** 副标题 */
  副标题?: string
  /** 左侧纯文本 (text / Spinner) */
  左侧文本?: string
  /** 右侧操作文本 */
  操作文本?: string
  /** Select 选项 */
  select选项?: { value: string; label: string }[]
  select值?: string
  onSelectChange?: (value: string) => void
  /** 右侧按钮点击 */
  onAction?: () => void
  children?: ReactNode
}

/* ── Icons — matched to Pixso DS colors ── */

/** Pixso .Arrow-right small — 12×24, Light/icon_tertiary */
function ArrowRightTertiary() {
  return (
    <HMSymbolIcon
      className="subheader__arrow-icon"
      name="chevron_right"
      size={24}
      style={{ fontSize: 18, width: 12 }}
    />
  )
}

/** Pixso .Arrow-Top — 24×24, Light/icon_tertiary */
function ArrowUpTertiary() {
  return <HMSymbolIcon className="subheader__arrow-icon" name="chevron_up" size={24} />
}

/* ── Main Component ── */

function SubHeader({
  左侧类型: leftType = "2line",
  右侧类型: rightType = "text",
  right = true,
  状态: state = "Enabled",
  标题: title = "Content subheading",
  副标题: subtitle = "subheading",
  左侧文本: leftText = "subheading",
  操作文本: actionText = "more",
  select选项 = [
    { value: "1", label: "Option 1" },
    { value: "2", label: "Option 2" },
  ],
  select值,
  onSelectChange,
  onAction,
  className,
  children,
  ...props
}: SubHeaderProps) {
  const isDisabled = state === "Disabled"
  const showRight = right

  return (
    <div
      className={cn(
        "subheader",
        `subheader--left-${leftType}`,
        `subheader--right-${rightType.replace(/\s+/g, "-")}`,
        `subheader--state-${state}`,
        right ? "subheader--right-on" : "subheader--right-off",
        className,
      )}
      aria-disabled={isDisabled || undefined}
      data-left-type={leftType}
      data-right-type={rightType}
      data-right={right}
      data-state={state}
      {...props}
    >
      {/* ── Left ── */}
      <div className="subheader__left">
        {leftType === "2line" && (
          <>
            <span className="subheader__title">{title}</span>
            {subtitle && <span className="subheader__subtitle">{subtitle}</span>}
          </>
        )}
        {leftType === "title" && (
          <span className="subheader__title">{title}</span>
        )}
        {leftType === "text" && (
          <span className="subheader__subtitle-text">{leftText}</span>
        )}
        {leftType === "Spinner" && (
          <Select
            尺寸="Medium"
            状态={isDisabled ? "Disabled" : "Enabled"}
            options={select选项}
            value={select值}
            defaultValue={select值}
            onValueChange={onSelectChange}
            placeholder="Select"
          />
        )}
      </div>

      {/* ── Right ── */}
      {showRight && (
        <div className="subheader__right">
          {/* text — Pixso .right/text: 14px Medium, Light/font_emphasize */}
          {rightType === "text" && (
            <button
              type="button" className="subheader__action subheader__action--emphasize"
              disabled={isDisabled} onClick={onAction}
            >
              {actionText}
            </button>
          )}

          {/* arrow — Pixso .right/arrow: "more" + Arrow-right(icon_tertiary), gap=4 */}
          {rightType === "arrow" && (
            <button
              type="button" className="subheader__action subheader__action--secondary"
              disabled={isDisabled} onClick={onAction}
            >
              <span className="subheader__action-text">{actionText}</span>
              <ArrowRightTertiary />
            </button>
          )}

          {/* arrow up — Pixso .right/arrow up: only Arrow-Top(icon_tertiary) */}
          {rightType === "arrow up" && (
            <button
              type="button" className="subheader__action subheader__action--secondary"
              disabled={isDisabled} onClick={onAction}
            >
              <ArrowUpTertiary />
            </button>
          )}

          {/* icon — Pixso .right/icon: only 3×.share icons, gap=16 */}
          {rightType === "icon" && (
            <div className="subheader__icon-group" aria-hidden="true">
              <HMSymbolIcon name="share" size={24} className="subheader__share-icon" />
              <HMSymbolIcon name="share" size={24} className="subheader__share-icon" />
              <HMSymbolIcon name="share" size={24} className="subheader__share-icon" />
            </div>
          )}
        </div>
      )}

      {children}
    </div>
  )
}

export { SubHeader, subheaderLeftTypes, subheaderRightTypes, subheaderStates }
export type { SubHeaderProps, SubHeaderLeftType, SubHeaderRightType, SubHeaderState }
