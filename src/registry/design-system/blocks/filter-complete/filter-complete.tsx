import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"

import { cn } from "@/registry/design-system/lib/utils"

import "./filter-complete.css"

/* ── Types ─── */

export interface FilterCompleteProps {
  /** 当前选中的筛选标签列表 */
  labels?: string[]
  /** 标签之间的分隔符 */
  separator?: string
  /** 点击展开筛选面板 */
  onClick?: () => void
  /** 自定义类名 */
  className?: string
}

/* ── Component ─── */

/**
 * FilterComplete — 筛选完成 Block
 *
 * 展示当前已选中的筛选条件摘要，点击可重新打开筛选面板。
 * 用于筛选页面的结果区域顶部，告知用户当前筛选状态。
 *
 * Pixso 来源：https://pixso.cn/app/design/f3YuUJ1DHBrZxJcUHOJeYg?item-id=83:9
 *
 * **1:1 还原要点：**
 * - 容器 360×40px，背景 rgb(24, 24, 26)
 * - 标签文案 body-s regular，rgba(255,255,255,0.9)，居中对齐
 * - 右侧 ChevronDown 图标 24px，rgba(255,255,255,0.4)
 */
export function FilterComplete({
  labels = [],
  separator = " / ",
  onClick,
  className,
}: FilterCompleteProps) {
  const displayText = labels.join(separator)

  return (
    <button
      type="button"
      className={cn("filter-complete", className)}
      onClick={onClick}
      aria-label={`当前筛选：${displayText}`}
    >
      <span className="filter-complete__text">{displayText}</span>
      <HMSymbolIcon className="filter-complete__icon" name="chevron_down" size={24} />
    </button>
  )
}

FilterComplete.displayName = "FilterComplete"
