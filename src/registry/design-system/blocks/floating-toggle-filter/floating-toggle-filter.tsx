import type { ComponentPropsWithoutRef } from "react"
import { useState, useCallback } from "react"

import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./floating-toggle-filter.css"

/* ── Types ─── */

/** DSL: 状态=默认|选中 */
export type FloatingToggleFilter状态 = "默认" | "选中"

/** DSL: 通透度=弱|标准|强 */
export type FloatingToggleFilter通透度 = "弱" | "标准" | "强"

/** A single row of toggle filter items */
export interface FloatingToggleFilterRow {
  /** Items in this row. Each item is a label string. */
  items: string[]
  /** Currently active item index in this row (-1 = none active). */
  activeIndex?: number
}

export interface FloatingToggleFilterProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** DSL: 通透度 — material surface transparency level */
  通透度?: FloatingToggleFilter通透度
  /** Row data: array of rows, each row has items and optional activeIndex. */
  rows?: FloatingToggleFilterRow[]
  /** Default active indices per row (uncontrolled). */
  defaultActiveIndices?: number[]
  /** Active indices per row (controlled). */
  activeIndices?: number[]
  /** Callback when a chip is clicked: (rowIndex, itemIndex) => void */
  onActiveChange?: (rowIndex: number, itemIndex: number) => void
}

/* ── Material Layers ── */

/** FLOATING_THIN fill + effect layer class names (from global.css) */
const floatingThinLayerClassNames = [
  "hm-floating-toggle-filter__material-fill-1",
  "hm-floating-toggle-filter__material-fill-2",
  "hm-floating-toggle-filter__material-effect-1",
  "hm-floating-toggle-filter__material-effect-3",
  "hm-floating-toggle-filter__material-effect-4",
  "hm-floating-toggle-filter__material-effect-5",
  "hm-floating-toggle-filter__material-effect-6",
  "hm-floating-toggle-filter__material-effect-7",
  "hm-floating-toggle-filter__material-effect-8",
] as const

/* ── Component ─── */

/**
 * FloatingToggleFilter — 筛选浮动切换按钮 Block
 *
 * Pixso 来源：`https://pixso.cn/app/design/f3YuUJ1DHBrZxJcUHOJeYg?item-id=79:57144`
 *
 * A multi-row floating toggle filter bar. Each row contains toggle chips;
 * one chip per row can be active (brand red background). Inactive chips use
 * the FLOATING_THIN material style.
 *
 * Props align with DSL:
 * - `通透度` → Pixso `通透度` variant (弱/标准/强)
 * - `rows` → Pixso row/child structure
 * - Active state → DSL `状态=选中`
 */
export function FloatingToggleFilter({
  通透度 = "弱",
  rows,
  defaultActiveIndices,
  activeIndices,
  onActiveChange,
  className,
  ...props
}: FloatingToggleFilterProps) {
  const resolvedRows = resolveRows(rows)

  const [uncontrolledActiveIndices, setUncontrolledActiveIndices] = useState<
    number[]
  >(() => {
    if (defaultActiveIndices) return defaultActiveIndices
    // Default: first item in each row is active (matches DSL screenshot)
    return resolvedRows.map(() => 0)
  })

  const currentActiveIndices = activeIndices ?? uncontrolledActiveIndices

  const handleChipClick = useCallback(
    (rowIndex: number, itemIndex: number) => {
      if (activeIndices === undefined) {
        setUncontrolledActiveIndices((prev) => {
          const next = [...prev]
          next[rowIndex] = itemIndex
          return next
        })
      }
      onActiveChange?.(rowIndex, itemIndex)
    },
    [activeIndices, onActiveChange],
  )

  return (
    <ListContainer
      className={cn("hm-floating-toggle-filter", className)}
      data-transparency={通透度}
      {...props}
    >
      {resolvedRows.map((row, rowIndex) => {
        const activeIndex = currentActiveIndices[rowIndex] ?? 0

        return (
          <ListContainer
            key={`row-${rowIndex}`}
            className="pixso-list-item hm-floating-toggle-filter__row"
            role="radiogroup"
            aria-label={`筛选行 ${rowIndex + 1}`}
          >
            {row.items.map((label, itemIndex) => {
              const isActive = itemIndex === activeIndex

              return (
                <button
                  key={`${label}-${itemIndex}`}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className="pixso-list-item hm-floating-toggle-filter__chip"
                  data-active={isActive ? "true" : "false"}
                  onClick={() => handleChipClick(rowIndex, itemIndex)}
                >
                  {/* Material surface layers */}
                  {floatingThinLayerClassNames.map((layerClass) => (
                    <span
                      key={layerClass}
                      className={cn(
                        "hm-material-style-layer",
                        layerClass,
                      )}
                    />
                  ))}
                  {/* Drop shadow layer */}
                  <span className="hm-floating-toggle-filter__chip-shadow" />
                  {/* Label */}
                  <span className="hm-floating-toggle-filter__chip-label">
                    {label}
                  </span>
                </button>
              )
            })}
          </ListContainer>
        )
      })}
    </ListContainer>
  )
}

FloatingToggleFilter.displayName = "FloatingToggleFilter"

/* ── Helpers ─── */

function resolveRows(
  rows: FloatingToggleFilterRow[] | undefined,
): FloatingToggleFilterRow[] {
  if (rows && rows.length > 0) return rows

  // Fallback: demo data matching the Pixso screenshot
  return [
    { items: ["全部", "国语", "欧美", "日本"], activeIndex: 0 },
    { items: ["全部", "男歌手", "女歌手", "组合"], activeIndex: 0 },
    { items: ["全部", "说唱", "流行", "民谣"], activeIndex: 2 },
  ]
}
