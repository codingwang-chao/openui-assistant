import { cn } from "@/registry/design-system/lib/utils"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"

import "./segmented-button.css"

/**
 * SegmentedButton 分段按钮
 *
 * Pixso: https://pixso.cn/app/design/QeDttX-H4qVEUZXJjNfTCw?item-id=594:14854
 *
 * OFF (单选): 容器 328×64 cr=20, 子项 cr=18, activated=白底, Selected=蓝底
 * ON  (多选): 容器 328×64 cr=0, 子项 cr=0, Selected=蓝底
 * Icon=off: 容器高度 40px
 * 组数: 2 | 3 | 4 | 5
 *
 * .highlight 指示器: HMSymbolIcon segmented_button_highlight (U+F012F), 24×24
 *   Enable: icon_secondary → rgba(0,0,0,0.6)
 *   activated: icon_primary → rgba(0,0,0,0.9)
 *   Selected: icon_on_primary → rgba(255,255,255,1)
 */

const multiSelectionValues = ["ON", "OFF"] as const
const iconVisibilityValues = ["on", "off"] as const
const groupCountValues = [2, 3, 4, 5] as const
const stateValues = ["Enable", "activated", "Selected"] as const
const positionValues = ["Left", "Mid", "Right"] as const

type MultiSelectionValue = (typeof multiSelectionValues)[number]
type IconVisibilityValue = (typeof iconVisibilityValues)[number]
type GroupCountValue = (typeof groupCountValues)[number]
type StateValue = (typeof stateValues)[number]
type PositionValue = (typeof positionValues)[number]

interface SegmentedButtonItem {
  label: string
  icon?: React.ReactNode
  状态?: StateValue
}

interface SegmentedButtonProps {
  /** 单选(OFF)/多选(ON) */
  multiSelection?: MultiSelectionValue
  /** 图标可见性 */
  Icon?: IconVisibilityValue
  /** 分段数量 (2–5) */
  组数?: GroupCountValue
  /** 自定义子项数据 */
  items?: SegmentedButtonItem[]
  /** 单选模式选中索引 */
  selectedIndex?: number
  /** 多选模式选中索引数组 */
  selectedIndices?: number[]
  /** 单选切换回调 */
  onSelect?: (index: number) => void
  /** 多选切换回调 */
  onMultiSelect?: (indices: number[]) => void
  className?: string
}

function SegmentedButton({
  multiSelection = "OFF",
  Icon = "off",
  组数: groupCount = 3,
  items,
  selectedIndex = 0,
  selectedIndices = [],
  onSelect,
  onMultiSelect,
  className,
}: SegmentedButtonProps) {
  const defaultLabels = ["Tab 1", "Tab 2", "Tab 3", "Tab 4", "Tab 5"]
  const effectiveItems: SegmentedButtonItem[] = items ?? defaultLabels.slice(0, groupCount).map((label) => ({ label }))
  const actualItemCount = Math.min(effectiveItems.length, groupCount)

  const handleItemClick = (index: number) => {
    if (multiSelection === "OFF") {
      onSelect?.(index)
    } else {
      const newSelected = selectedIndices.includes(index)
        ? selectedIndices.filter((i) => i !== index)
        : [...selectedIndices, index]
      onMultiSelect?.(newSelected)
    }
  }

  const getItemState = (index: number): StateValue => {
    if (effectiveItems[index]?.状态) {
      return effectiveItems[index].状态!
    }
    if (multiSelection === "OFF") {
      return index === selectedIndex ? "activated" : "Enable"
    }
    return selectedIndices.includes(index) ? "Selected" : "Enable"
  }

  return (
    <div
      className={cn(
        "segmented-button",
        `segmented-button--${multiSelection.toLowerCase()}`,
        `segmented-button--icon-${Icon}`,
        `segmented-button--count-${groupCount}`,
        className
      )}
      role="tablist"
      data-multi-selection={multiSelection}
      data-icon={Icon}
      data-group-count={groupCount}
    >
      {effectiveItems.slice(0, actualItemCount).map((item, index) => {
        const position = getPosition(index, actualItemCount)
        const state = getItemState(index)
        const showIcon = Icon === "on"

        return (
          <SegmentedButtonItemInternal
            key={index}
            位置={position}
            状态={state}
            label={item.label}
            icon={item.icon}
            showIcon={showIcon}
            onClick={() => handleItemClick(index)}
          />
        )
      })}
    </div>
  )
}

function getPosition(index: number, count: number): PositionValue {
  if (count <= 1) return "Mid"
  if (index === 0) return "Left"
  if (index === count - 1) return "Right"
  return "Mid"
}

/* ========== SegmentedButtonItemInternal ========== */

interface SegmentedButtonItemInternalProps {
  位置?: PositionValue
  状态?: StateValue
  label?: string
  icon?: React.ReactNode
  showIcon?: boolean
  onClick?: () => void
  className?: string
}

/** .highlight 指示器字符: HM Symbol U+F012F */
const HIGHLIGHT_GLYPH = "segmented_button_highlight"

function SegmentedButtonItemInternal({
  位置: position = "Mid",
  状态: state = "Enable",
  label = "Tabs",
  icon,
  showIcon = false,
  onClick,
  className,
}: SegmentedButtonItemInternalProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={state === "activated" || state === "Selected"}
      className={cn(
        "segmented-button__item",
        `segmented-button__item--${position.toLowerCase()}`,
        `segmented-button__item--state-${state.toLowerCase()}`,
        className
      )}
      onClick={onClick}
      data-position={position}
      data-state={state}
    >
      {/* .highlight 指示器 (DSL: 24×24, HM Symbol U+F012F) — 图标在文字上方 */}
      {showIcon && icon === undefined && (
        <HMSymbolIcon
          name={HIGHLIGHT_GLYPH}
          size={24}
          className="segmented-button__indicator"
        />
      )}
      {showIcon && icon !== undefined && (
        <span className="segmented-button__icon">{icon}</span>
      )}
      <span className="segmented-button__label">{label}</span>
    </button>
  )
}

export {
  SegmentedButton,
  SegmentedButtonItemInternal,
  multiSelectionValues,
  iconVisibilityValues,
  groupCountValues,
  stateValues,
  positionValues,
}
export type {
  SegmentedButtonProps,
  SegmentedButtonItem,
  MultiSelectionValue,
  IconVisibilityValue,
  GroupCountValue,
  StateValue,
  PositionValue,
}
