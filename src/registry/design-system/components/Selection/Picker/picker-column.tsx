import { useCallback, useEffect, useRef, useState } from "react"
import { cn } from "@/registry/design-system/lib/utils"

import { PickerItem, type PickerItemType } from "./picker-item"

interface PickerColumnProps {
  items: string[]
  selectedIndex?: number
  onSelect?: (index: number) => void
  className?: string
}

/**
 * 顶部/底部 spacer 高度：(容器高度 - 选中项高度) / 2，
 * 确保首尾项也能滚入视口中心。
 */
const SPACER_HEIGHT = 72 // (200 - 56) / 2

/**
 * 滚轮停止后的吸附延迟（ms）。
 * 用户在此时长内未继续滚动则自动吸附到最近项。
 */
const SNAP_DELAY = 180

function PickerColumn({
  items,
  selectedIndex = 0,
  onSelect,
  className,
}: PickerColumnProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  /** 当前位于视口中心的 item 索引（即蓝色选中项） */
  const [activeIndex, setActiveIndex] = useState(selectedIndex)

  /** 标记是否为程序触发的滚动（外部 selectedIndex 变更 / 点击 item / snap），
   *  此类滚动不应再次触发 activeIndex 计算 */
  const isProgrammaticRef = useRef(false)

  const snapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rafRef = useRef<number | null>(null)

  /* ---- 将指定 index 的 item 滚到视口中心 ---- */
  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = "auto") => {
      const container = containerRef.current
      if (!container) return

      const el = container.querySelector(
        `[data-index="${index}"]`
      ) as HTMLElement | null
      if (!el) return

      const containerHeight = container.clientHeight
      const itemTop = el.offsetTop
      const itemHeight = el.offsetHeight

      isProgrammaticRef.current = true
      container.scrollTo({
        top: itemTop - (containerHeight - itemHeight) / 2,
        behavior,
      })

      // 程序滚动结束后重置标记（smooth 滚动是异步的）
      if (behavior === "smooth") {
        setTimeout(() => {
          isProgrammaticRef.current = false
        }, 400)
      } else {
        // auto 行为同步，下一帧重置
        requestAnimationFrame(() => {
          isProgrammaticRef.current = false
        })
      }
    },
    []
  )

  /* ---- 响应外部 selectedIndex 变更 ---- */
  useEffect(() => {
    scrollToIndex(selectedIndex, "auto")
  }, [selectedIndex, scrollToIndex])

  /* ---- 初始定位 ---- */
  useEffect(() => {
    requestAnimationFrame(() => {
      scrollToIndex(selectedIndex, "auto")
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---- 根据当前 scrollTop 计算哪个 item 在视口中心 ---- */
  const computeActiveFromScroll = useCallback(() => {
    const container = containerRef.current
    if (!container) return

    const viewportCenter = container.scrollTop + container.clientHeight / 2

    let closestIndex = 0
    let closestDistance = Infinity

    const itemElements = container.querySelectorAll("[data-index]")
    itemElements.forEach((el) => {
      const htmlEl = el as HTMLElement
      const index = Number(htmlEl.dataset.index)
      if (Number.isNaN(index)) return

      const itemCenter = htmlEl.offsetTop + htmlEl.offsetHeight / 2
      const distance = Math.abs(itemCenter - viewportCenter)
      if (distance < closestDistance) {
        closestDistance = distance
        closestIndex = index
      }
    })

    setActiveIndex((prev) => (prev === closestIndex ? prev : closestIndex))
    return closestIndex
  }, [])

  /* ---- 滚动事件（rAF 节流） ---- */
  const handleScroll = useCallback(() => {
    if (isProgrammaticRef.current) return
    if (rafRef.current !== null) return // 已有待处理的 rAF

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      const newIndex = computeActiveFromScroll()

      // 滚动停止后 snap 到最近项
      if (snapTimerRef.current !== null) {
        clearTimeout(snapTimerRef.current)
      }
      snapTimerRef.current = setTimeout(() => {
        if (newIndex !== undefined) {
          isProgrammaticRef.current = true
          scrollToIndex(newIndex, "smooth")
          if (onSelect) onSelect(newIndex)
        }
      }, SNAP_DELAY)
    })
  }, [computeActiveFromScroll, scrollToIndex, onSelect])

  /* ---- 点击 item ---- */
  const handleItemClick = useCallback(
    (index: number) => {
      if (onSelect) onSelect(index)
      scrollToIndex(index, "smooth")
    },
    [onSelect, scrollToIndex]
  )

  /* ---- 清理 ---- */
  useEffect(() => {
    return () => {
      if (snapTimerRef.current !== null) {
        clearTimeout(snapTimerRef.current)
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={cn("picker-column", className)}
      role="listbox"
      aria-label="Picker column"
      onScroll={handleScroll}
    >
      {/* 顶部 spacer：确保第一项也能滚到中心 */}
      <div
        style={{ height: SPACER_HEIGHT, flexShrink: 0 }}
        aria-hidden="true"
      />

      {items.map((item, index) => {
        const distance = Math.abs(index - activeIndex)
        let itemType: PickerItemType
        if (distance === 0) {
          itemType = "Medium"
        } else if (distance === 1) {
          itemType = "Small"
        } else {
          itemType = "Mini"
        }

        return (
          <PickerItem
            key={index}
            类型={itemType}
            selected={distance === 0}
            onClick={() => handleItemClick(index)}
            data-index={index}
            role="option"
            aria-selected={distance === 0}
          >
            {item}
          </PickerItem>
        )
      })}

      {/* 底部 spacer：确保最后一项也能滚到中心 */}
      <div
        style={{ height: SPACER_HEIGHT, flexShrink: 0 }}
        aria-hidden="true"
      />
    </div>
  )
}

export { PickerColumn }
export type { PickerColumnProps }
