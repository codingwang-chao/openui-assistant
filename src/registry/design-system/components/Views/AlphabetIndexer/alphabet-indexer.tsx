import { useRef, useState } from "react"
import type { HTMLAttributes, PointerEvent } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./alphabet-indexer.css"

export const alphabetIndexerTypes = ["port", "land"] as const

export type AlphabetIndexerType = (typeof alphabetIndexerTypes)[number]

export interface AlphabetIndexerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Pixso 顶层变体：`port` 或 `land` */
  类型?: AlphabetIndexerType
  /** 当前选中的索引值；传入后组件进入受控模式 */
  activeLabel?: string
  /** 非受控模式下的初始选中值 */
  defaultActiveLabel?: string
  /** 自定义索引项；不传时使用 Pixso 默认 port/land 序列 */
  labels?: readonly string[]
  /** 选中索引项时触发 */
  onIndexSelect?: (label: string) => void
  /** 按住索引项开始时触发，用于弹出放大预览 */
  onIndexPressStart?: (label: string) => void
  /** 按住并拖动到其它索引项时触发 */
  onIndexPressChange?: (label: string) => void
  /** 松开或取消按压时触发 */
  onIndexPressEnd?: () => void
}

type AlphabetIndexerItemState = "enabled" | "hover" | "activated"

type AlphabetIndexerNode =
  | {
      kind: "item"
      label: string
      状态?: AlphabetIndexerItemState
    }
  | {
      kind: "dot"
    }
  | {
      kind: "star"
    }

const portNodes: readonly AlphabetIndexerNode[] = [
  { kind: "item", label: "#" },
  { kind: "star" },
  { kind: "item", label: "A" },
  { kind: "item", label: "B" },
  { kind: "item", label: "C" },
  { kind: "item", label: "D" },
  { kind: "item", label: "E" },
  { kind: "item", label: "F" },
  { kind: "item", label: "G", 状态: "activated" },
  { kind: "item", label: "H" },
  { kind: "item", label: "I" },
  { kind: "item", label: "J", 状态: "hover" },
  { kind: "item", label: "K" },
  { kind: "item", label: "L" },
  { kind: "item", label: "M" },
  { kind: "item", label: "N" },
  { kind: "item", label: "O" },
  { kind: "item", label: "P" },
  { kind: "item", label: "Q" },
  { kind: "item", label: "R" },
  { kind: "item", label: "S" },
  { kind: "item", label: "T" },
  { kind: "item", label: "U" },
  { kind: "item", label: "V" },
  { kind: "item", label: "W" },
  { kind: "item", label: "X" },
  { kind: "item", label: "Y" },
  { kind: "item", label: "Z" },
]

const landNodes: readonly AlphabetIndexerNode[] = [
  { kind: "item", label: "#" },
  { kind: "item", label: "A" },
  { kind: "dot" },
  { kind: "item", label: "G", 状态: "activated" },
  { kind: "dot" },
  { kind: "item", label: "J" },
  { kind: "dot" },
  { kind: "item", label: "O" },
  { kind: "dot" },
  { kind: "item", label: "S" },
  { kind: "dot" },
  { kind: "item", label: "W", 状态: "hover" },
  { kind: "dot" },
  { kind: "item", label: "Z" },
]

function AlphabetIndexerItem({
  active,
  label,
  onSelect,
}: {
  active: boolean
  label: string
  onSelect: (label: string) => void
}) {
  return (
    <button
      aria-current={active ? "true" : undefined}
      className={cn(
        "alphabet-indexer__item",
        active
          ? "alphabet-indexer__item--activated"
          : "alphabet-indexer__item--enabled",
      )}
      data-index-label={label}
      onClick={() => onSelect(label)}
      type="button"
    >
      <span className="alphabet-indexer__label">{label}</span>
    </button>
  )
}

function AlphabetIndexerDot() {
  return <div className="alphabet-indexer__dot" aria-hidden="true" />
}

function AlphabetIndexerStar() {
  return (
    <div className="alphabet-indexer__star" aria-hidden="true">
      <HMSymbolIcon className="alphabet-indexer__star-icon" name="star" size={9} />
    </div>
  )
}

export function AlphabetIndexer({
  类型 = "port",
  activeLabel,
  className,
  defaultActiveLabel = "G",
  labels,
  onIndexPressChange,
  onIndexPressEnd,
  onIndexPressStart,
  onIndexSelect,
  ...rest
}: AlphabetIndexerProps) {
  const [internalActiveLabel, setInternalActiveLabel] =
    useState(defaultActiveLabel)
  const pointerActiveRef = useRef(false)
  const suppressNextClickRef = useRef(false)
  const selectedLabel = activeLabel ?? internalActiveLabel
  const nodes =
    labels === undefined
      ? 类型 === "port"
        ? portNodes
        : landNodes
      : labels.map((label) => ({ kind: "item", label }) as const)

  const handleSelect = (label: string) => {
    if (activeLabel === undefined) {
      setInternalActiveLabel(label)
    }

    onIndexSelect?.(label)
  }

  const handleItemClick = (label: string) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false
      return
    }

    handleSelect(label)
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const label = getIndexerLabelFromTarget(event.target)
    if (!label) return

    pointerActiveRef.current = true
    suppressNextClickRef.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    handleSelect(label)
    onIndexPressStart?.(label)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointerActiveRef.current) return

    const label = getIndexerLabelFromPoint(event.clientX, event.clientY)
    if (label) {
      onIndexPressChange?.(label)
    }
  }

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointerActiveRef.current) return

    pointerActiveRef.current = false
    onIndexPressEnd?.()

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <div
      {...rest}
      className={cn("alphabet-indexer", `alphabet-indexer--${类型}`, className)}
      onPointerCancel={handlePointerEnd}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
    >
      {nodes.map((node, index) => {
        if (node.kind === "dot") {
          return <AlphabetIndexerDot key={`dot-${index}`} />
        }

        if (node.kind === "star") {
          return <AlphabetIndexerStar key={`star-${index}`} />
        }

        return (
          <AlphabetIndexerItem
            active={node.label === selectedLabel}
            key={`${node.label}-${index}`}
            label={node.label}
            onSelect={handleItemClick}
          />
        )
      })}
    </div>
  )
}

function getIndexerLabelFromTarget(target: EventTarget) {
  const element = target instanceof Element ? target : null
  return element
    ?.closest<HTMLElement>(".alphabet-indexer__item")
    ?.dataset.indexLabel
}

function getIndexerLabelFromPoint(clientX: number, clientY: number) {
  return document
    .elementFromPoint(clientX, clientY)
    ?.closest<HTMLElement>(".alphabet-indexer__item")
    ?.dataset.indexLabel
}
