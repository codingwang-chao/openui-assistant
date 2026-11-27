import React, { useState, useRef, useEffect, useMemo } from "react"
import { cn } from "@/registry/design-system/lib/utils"
import { AlphabetIndexer } from "@/registry/design-system/components/Views/AlphabetIndexer"
import { FloatingAlphabetIndexerLable } from "@/registry/design-system/components/Views/FloatingAlphabetIndexerLable"
import type { CnIndexItem } from "@/registry/design-system/components/Views/FloatingAlphabetIndexerLable"
import type { FilterListItemData } from "@/registry/design-system/blocks/filter-list/filter-list-item"
import { FilterListItem } from "@/registry/design-system/blocks/filter-list/filter-list-item"
import "./scroll-list.css"

/* ─ Types ─── */

export interface ScrollListItemData extends FilterListItemData {
  /** 索引字母（用于 AlphabetIndexer 定位） */
  indexLetter?: string
}

export interface ScrollListProps {
  /** 列表项数据 */
  items?: ScrollListItemData[]
  /** AlphabetIndexer 变体：port（全量字母）| land（字母+圆点缩写） */
  类型?: "port" | "land"
  /** 点击列表项回调 */
  onItemClick?: (index: number, item: ScrollListItemData) => void
  /** 拖动索引条时的放大预览内容 */
  getIndexPreviewItems?: (
    letter: string,
    items: readonly ScrollListItemData[],
  ) => readonly CnIndexItem[]
  /** 自定义类名 */
  className?: string
}

/* ── Helpers ─── */

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

function getLetterForItem(item: ScrollListItemData, fallbackIndex: number): string {
  if (item.indexLetter) return item.indexLetter.toUpperCase()
  const title = item.title || ""
  const firstChar = title.charAt(0).toUpperCase()
  if (ALPHABET.includes(firstChar)) return firstChar
  return ALPHABET[Math.min(fallbackIndex, ALPHABET.length - 1)]
}

/* ── ScrollList ─── */

export const ScrollList: React.FC<ScrollListProps> = ({
  items = [],
  类型 = "land",
  getIndexPreviewItems,
  onItemClick,
  className,
}) => {
  const [activeLetter, setActiveLetter] = useState<string>("G")
  const [labelPos, setLabelPos] = useState<{ top: number } | null>(null)
  const [isPreviewVisible, setIsPreviewVisible] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const indexerRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)

  // Build items with letters
  const itemsWithLetters = useMemo(
    () =>
      items.map((item, i) => ({
        ...item,
        _letter: getLetterForItem(item, i),
      })),
    [items],
  )
  const activeLetterItems = useMemo(
    () => itemsWithLetters.filter((item) => item._letter === activeLetter),
    [activeLetter, itemsWithLetters],
  )
  const previewItems = useMemo(() => {
    if (getIndexPreviewItems) {
      return getIndexPreviewItems(activeLetter, activeLetterItems)
    }

    return buildIndexPreviewItems(activeLetter, activeLetterItems)
  }, [activeLetter, activeLetterItems, getIndexPreviewItems])

  useEffect(() => {
    const firstLetter = itemsWithLetters[0]?._letter
    if (
      firstLetter &&
      !itemsWithLetters.some((item) => item._letter === activeLetter)
    ) {
      setActiveLetter(firstLetter)
    }
  }, [activeLetter, itemsWithLetters])

  // 动态测量 AlphabetIndexer 中目标字母位置，定位 floating label
  useEffect(() => {
    const updateLabelPosition = () => {
      const indexerEl = indexerRef.current
      const labelEl = labelRef.current
      if (!indexerEl || !labelEl) return

      // 在 AlphabetIndexer 中找到当前激活字母的 item 元素
      const letterItems = indexerEl.querySelectorAll(".alphabet-indexer__item")
      let targetEl: Element | null = null

      for (const item of letterItems) {
        const labelSpan = item.querySelector(".alphabet-indexer__label")
        if (labelSpan && labelSpan.textContent?.trim() === activeLetter) {
          targetEl = item
          break
        }
      }

      // 获取字母 item 相对于 scroll-list 容器的位置
      const containerRect = indexerEl.closest(".scroll-list")?.getBoundingClientRect()
      if (!containerRect) return

      const itemCenterY = targetEl
        ? getElementCenterY(targetEl, containerRect)
        : getFallbackIndexerY(indexerEl, activeLetter, containerRect)
      const labelAnchorOffset = 33 // cn preview first item center: 5 + 4 + 24
      const labelHeight = 178

      setLabelPos({
        top: clamp(
          itemCenterY - labelAnchorOffset,
          0,
          containerRect.height - labelHeight,
        ),
      })
    }

    updateLabelPosition()
    // 窗口尺寸变化时重新测量
    window.addEventListener("resize", updateLabelPosition)
    return () => window.removeEventListener("resize", updateLabelPosition)
  }, [activeLetter, isPreviewVisible])

  const handleIndexSelect = (letter: string) => {
    setActiveLetter(letter)

    if (letter === "#") {
      listRef.current?.scrollTo({ top: 0, behavior: "smooth" })
      return
    }

    const targetIndex = itemsWithLetters.findIndex(
      (item) => item._letter === letter,
    )
    const targetEl = itemRefs.current.get(targetIndex)

    targetEl?.scrollIntoView({
      block: "start",
      behavior: "smooth",
    })
  }

  const handleIndexPressStart = (letter: string) => {
    handleIndexSelect(letter)
  }

  const handleIndexPressChange = (letter: string) => {
    if (!letter) return

    setIsPreviewVisible(true)
    if (letter !== activeLetter) handleIndexSelect(letter)
  }

  const handleIndexPressEnd = () => {
    setIsPreviewVisible(false)
  }

  // Track scroll to update active letter
  useEffect(() => {
    const container = listRef.current
    if (!container) return

    const handleScroll = () => {
      const scrollTop = container.scrollTop
      let currentLetter = itemsWithLetters[0]?._letter || "A"

      for (let i = 0; i < itemsWithLetters.length; i++) {
        const el = itemRefs.current.get(i)
        if (el) {
          const offsetTop = el.offsetTop
          if (offsetTop <= scrollTop + 40) {
            currentLetter = itemsWithLetters[i]._letter
          }
        }
      }
      setActiveLetter(currentLetter)
    }

    container.addEventListener("scroll", handleScroll, { passive: true })
    return () => container.removeEventListener("scroll", handleScroll)
  }, [itemsWithLetters])

  return (
    <div className={cn("scroll-list", className)}>
      {/* Scrollable list area */}
      <div ref={listRef} className="scroll-list__list" data-slot="list-container">
        {itemsWithLetters.map((item, index) => (
          <div
            className="pixso-list-item"
            key={`${item.title}-${index}`}
            ref={(el) => {
              if (el) itemRefs.current.set(index, el)
            }}
          >
            <FilterListItem
              avatarSrc={item.avatarSrc}
              avatarAlt={item.avatarAlt}
              title={item.title}
              showDivider={index < itemsWithLetters.length - 1}
              dividerInsetEnd={28}
              onClick={onItemClick ? () => onItemClick(index, item) : undefined}
            />
          </div>
        ))}
      </div>

      {/* Alphabet Indexer sidebar */}
      <div ref={indexerRef} className="scroll-list__indexer">
        <AlphabetIndexer
          activeLabel={activeLetter}
          onIndexPressChange={handleIndexPressChange}
          onIndexPressEnd={handleIndexPressEnd}
          onIndexPressStart={handleIndexPressStart}
          onIndexSelect={handleIndexSelect}
          类型={类型}
        />
      </div>

      {/* 仅在按住并拖动 AlphabetIndexer 时挂载浮动 Label。 */}
      {isPreviewVisible ? (
        <div
          ref={labelRef}
          className="scroll-list__floating-label"
          style={
            labelPos
              ? {
                  top: `${labelPos.top}px`,
                }
              : undefined
          }
          data-letter={activeLetter}
        >
          <FloatingAlphabetIndexerLable
            activeIndex={0}
            items={previewItems}
            类型="cn"
            通透度="标准"
          />
        </div>
      ) : null}
    </div>
  )
}

ScrollList.displayName = "ScrollList"

function getElementCenterY(element: Element, containerRect: DOMRect) {
  const itemRect = element.getBoundingClientRect()
  return itemRect.top + itemRect.height / 2 - containerRect.top
}

function getFallbackIndexerY(
  indexerEl: HTMLDivElement,
  activeLetter: string,
  containerRect: DOMRect,
) {
  const indexerRect = indexerEl.getBoundingClientRect()
  const indexerTop = indexerRect.top - containerRect.top
  const letterIndex = ALPHABET.indexOf(activeLetter)

  if (letterIndex < 0) {
    return indexerTop
  }

  return indexerTop + (letterIndex / (ALPHABET.length - 1)) * indexerRect.height
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function buildIndexPreviewItems(
  activeLetter: string,
  items: readonly ScrollListItemData[],
): readonly CnIndexItem[] {
  const labelItems = items
    .slice(0, 2)
    .map((item) => ({
      text: getPreviewText(item.title),
      状态: "enabled" as const,
    }))
    .filter((item) => item.text.length > 0)

  return [{ text: activeLetter, 状态: "activated" }, ...labelItems]
}

function getPreviewText(title: string) {
  const trimmedTitle = title.trim()

  if (!trimmedTitle) {
    return ""
  }

  return Array.from(trimmedTitle)[0] ?? ""
}
