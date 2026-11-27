import type {
  ButtonHTMLAttributes,
  CSSProperties,
  ComponentPropsWithoutRef,
  KeyboardEvent,
  MouseEventHandler,
  PointerEvent,
  ReactNode,
} from "react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import {
  floatingBindSheetContentOptions,
  floatingBindSheetRightIconOptions,
  floatingBindSheet状态Options,
  floatingBindSheet通透度Options,
} from "./floating-bind-sheet.constants"
import "./floating-bind-sheet.css"

type FloatingBindSheet通透度 = (typeof floatingBindSheet通透度Options)[number]
type FloatingBindSheet状态 = (typeof floatingBindSheet状态Options)[number]
type FloatingBindSheetRightIcon = (typeof floatingBindSheetRightIconOptions)[number]
type FloatingBindSheetContent = (typeof floatingBindSheetContentOptions)[number]

type FloatingBindSheetCloseButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children" | "onClick" | "type"
>

type FloatingBindSheetStyle = CSSProperties & {
  "--floating-bind-sheet-height"?: string
  "--floating-bind-sheet-bg"?: string
}

const DEFAULT_SHEET_SNAP_HEIGHTS = [149, 434, 748] as const

function getClosestSnapHeight(height: number, tiers: readonly number[]) {
  return tiers.reduce((closest, tier) =>
    Math.abs(tier - height) < Math.abs(closest - height) ? tier : closest,
  tiers[0])
}

function getSnapTierIndex(height: number, tiers: readonly number[]) {
  const closest = getClosestSnapHeight(height, tiers)
  return tiers.findIndex((tier) => tier === closest)
}

interface FloatingBindSheetProps
  extends Omit<ComponentPropsWithoutRef<"section">, "title" | "content"> {
  通透度?: FloatingBindSheet通透度
  状态?: FloatingBindSheet状态
  Title?: string
  "Right icon"?: FloatingBindSheetRightIcon
  content?: FloatingBindSheetContent
  draggable?: boolean
  defaultHeight?: number
  minHeight?: number
  maxHeight?: number
  /** Optional snap tiers. Drag remains fluid; release snaps to nearest tier. */
  snapHeights?: readonly number[]
  fixedToBottom?: boolean
  /**
   * Runtime alias kept for React ergonomics; Pixso-aligned stories use `Title`.
   */
  title?: string
  closeButtonLabel?: string
  onClose?: MouseEventHandler<HTMLButtonElement>
  onHeightChange?: (height: number) => void
  closeButtonProps?: FloatingBindSheetCloseButtonProps
  /** 自定义背景色；默认使用当前主题的 FLOATING_ULTRA_THICK 材质 */
  bgColor?: string
  children?: ReactNode
}

function FloatingBindSheet({
  "Right icon": rightIconVisible = true,
  Title,
  content = true,
  通透度: material = "标准",
  状态: state = "默认",
  draggable = false,
  defaultHeight = 240,
  minHeight = 160,
  maxHeight = 560,
  snapHeights,
  fixedToBottom = false,
  title = "Title",
  closeButtonLabel = "Close",
  onClose,
  onHeightChange,
  closeButtonProps,
  bgColor,
  children,
  className,
  style,
  ...props
}: FloatingBindSheetProps) {
  const resolvedSnapHeights = useMemo(
    () => (snapHeights?.length ? [...snapHeights].sort((a, b) => a - b) : undefined),
    [snapHeights],
  )
  const snapMin = resolvedSnapHeights?.[0] ?? minHeight
  const snapMax = resolvedSnapHeights?.[resolvedSnapHeights.length - 1] ?? maxHeight
  const [height, setHeight] = useState(() =>
    resolvedSnapHeights
      ? getClosestSnapHeight(defaultHeight, resolvedSnapHeights)
      : defaultHeight,
  )
  const [isDragging, setIsDragging] = useState(false)
  const dragRef = useRef({
    currentHeight: defaultHeight,
    height: defaultHeight,
    pointerId: -1,
    startY: 0,
  })
  const resolvedTitle = Title ?? title

  const clampHeight = useCallback(
    (nextHeight: number) => Math.min(snapMax, Math.max(snapMin, nextHeight)),
    [snapMax, snapMin],
  )
  const resolvedHeight = draggable ? clampHeight(height) : clampHeight(defaultHeight)

  useEffect(() => {
    onHeightChange?.(resolvedHeight)
  }, [onHeightChange, resolvedHeight])

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      if (!draggable) {
        return
      }

      event.preventDefault()
      dragRef.current = {
        currentHeight: resolvedHeight,
        height: resolvedHeight,
        pointerId: event.pointerId,
        startY: event.clientY,
      }
      event.currentTarget.setPointerCapture(event.pointerId)
      setIsDragging(true)
    },
    [draggable, resolvedHeight],
  )

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      if (!draggable || dragRef.current.pointerId !== event.pointerId) {
        return
      }

      const delta = dragRef.current.startY - event.clientY
      const nextHeight = clampHeight(dragRef.current.height + delta)
      dragRef.current.currentHeight = nextHeight
      setHeight(nextHeight)
    },
    [clampHeight, draggable],
  )

  const handlePointerEnd = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      if (dragRef.current.pointerId !== event.pointerId) {
        return
      }

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }

      dragRef.current.pointerId = -1
      setIsDragging(false)
      if (resolvedSnapHeights) {
        setHeight(getClosestSnapHeight(dragRef.current.currentHeight, resolvedSnapHeights))
      }
    },
    [clampHeight, resolvedSnapHeights],
  )

  const handleHandleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (!draggable) {
        return
      }

      let nextHeight: number | undefined

      if (resolvedSnapHeights) {
        const tierIndex = getSnapTierIndex(resolvedHeight, resolvedSnapHeights)
        if (event.key === "ArrowUp" || event.key === "PageUp") {
          nextHeight = resolvedSnapHeights[Math.min(tierIndex + 1, resolvedSnapHeights.length - 1)]
        } else if (event.key === "ArrowDown" || event.key === "PageDown") {
          nextHeight = resolvedSnapHeights[Math.max(tierIndex - 1, 0)]
        } else if (event.key === "Home") {
          nextHeight = resolvedSnapHeights[0]
        } else if (event.key === "End") {
          nextHeight = resolvedSnapHeights[resolvedSnapHeights.length - 1]
        }
      } else {
        const heightStep = event.shiftKey ? 40 : 16
        if (event.key === "ArrowUp" || event.key === "PageUp") {
          nextHeight = resolvedHeight + heightStep
        } else if (event.key === "ArrowDown" || event.key === "PageDown") {
          nextHeight = resolvedHeight - heightStep
        } else if (event.key === "Home") {
          nextHeight = snapMin
        } else if (event.key === "End") {
          nextHeight = snapMax
        }
      }

      if (nextHeight === undefined) {
        return
      }

      event.preventDefault()
      setHeight(clampHeight(nextHeight))
    },
    [clampHeight, draggable, resolvedHeight, resolvedSnapHeights, snapMax, snapMin],
  )

  return (
    <section
      className={cn(
        "pixso-floating-sheet hm-material-floating-ultra-thick",
        fixedToBottom && "pixso-floating-sheet--fixed-bottom",
        draggable && "pixso-floating-sheet--draggable",
        isDragging && "pixso-floating-sheet--dragging",
        c2dClass("FloatingBindSheet", {
          通透度: material,
          状态: state,
          Title: resolvedTitle,
          "Right icon": rightIconVisible ? "true" : "false",
          content: content ? "true" : "false",
          draggable: draggable ? "true" : "false",
          defaultHeight: String(defaultHeight),
          minHeight: String(minHeight),
          maxHeight: String(maxHeight),
          height: String(resolvedHeight),
          ...(resolvedSnapHeights?.length
            ? { snapHeights: resolvedSnapHeights.join(",") }
            : {}),
        }),
        className,
      )}
      data-material={material}
      data-state={state}
      data-draggable={draggable ? "true" : "false"}
      style={{
        "--floating-bind-sheet-height": `${resolvedHeight}px`,
        ...(bgColor ? { "--floating-bind-sheet-bg": bgColor } : {}),
        ...style,
      } as FloatingBindSheetStyle}
      {...props}
    >
      <button
        aria-label="Resize sheet"
        aria-orientation="vertical"
        aria-valuemax={snapMax}
        aria-valuemin={snapMin}
        aria-valuenow={resolvedHeight}
        className="pixso-floating-sheet__handle-row"
        disabled={!draggable}
        onPointerCancel={handlePointerEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onKeyDown={handleHandleKeyDown}
        role="slider"
        type="button"
      >
        <div className="pixso-floating-sheet__handle" />
      </button>
      <div className="pixso-floating-sheet__header">
        <h2 className="pixso-floating-sheet__title">{resolvedTitle}</h2>
        {rightIconVisible ? (
          <button
            aria-label={closeButtonLabel}
            className="pixso-floating-sheet__close-button"
            onClick={onClose}
            type="button"
            {...closeButtonProps}
          >
            <CloseGlyph />
          </button>
        ) : null}
      </div>
      {content ? (
        <div className="pixso-floating-sheet__content">
          {children ?? <DefaultPlaceholder />}
        </div>
      ) : null}
    </section>
  )
}

function DefaultPlaceholder() {
  return <div className="pixso-floating-sheet__placeholder" aria-hidden="true" />
}

function CloseGlyph() {
  return (
    <HMSymbolIcon
      className="pixso-floating-sheet__close-icon"
      name="xmark"
      size={18}
    />
  )
}

export { DEFAULT_SHEET_SNAP_HEIGHTS, FloatingBindSheet }
export type {
  FloatingBindSheetCloseButtonProps,
  FloatingBindSheetContent,
  FloatingBindSheetProps,
  FloatingBindSheetRightIcon,
  FloatingBindSheet状态,
  FloatingBindSheet通透度,
}
