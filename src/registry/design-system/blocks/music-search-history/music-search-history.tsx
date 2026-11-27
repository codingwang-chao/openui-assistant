import type { HTMLAttributes } from "react"

import { Chips } from "@/registry/design-system/components/Controls/Chips"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./music-search-history.css"

export interface MusicSearchHistoryItem {
  id?: string
  label: string
}

export interface MusicSearchHistoryProps extends HTMLAttributes<HTMLElement> {
  标题?: string
  历史记录?: MusicSearchHistoryItem[]
  显示标题?: boolean
  显示展开?: boolean
  on清空点击?: () => void
  on展开点击?: () => void
  on历史点击?: (item: MusicSearchHistoryItem) => void
}

export function MusicSearchHistory({
  标题 = "搜索历史",
  历史记录 = [],
  显示标题 = true,
  显示展开 = true,
  on清空点击,
  on展开点击,
  on历史点击,
  className,
  ...props
}: MusicSearchHistoryProps) {
  const hasHistory = 历史记录.length > 0

  return (
    <section
      className={cn(
        "music-search-history",
        hasHistory && "music-search-history--with-content",
        className,
      )}
      aria-label={标题}
      {...props}
    >
      {显示标题 ? (
        <header className="music-search-history__header">
          <h2 className="music-search-history__title">{标题}</h2>
          <button
            aria-label="清空搜索历史"
            className="music-search-history__clear"
            onClick={on清空点击}
            type="button"
          >
            <HMSymbolIcon
              className="music-search-history__trash-icon"
              name="trash"
              size={24}
            />
          </button>
        </header>
      ) : null}

      {hasHistory ? (
        <div className="music-search-history__body">
          <ListContainer className="music-search-history__chips" role="list">
            {历史记录.map((item) => (
              <Chips
                key={item.id ?? item.label}
                className="pixso-list-item music-search-history__chip"
                icon={false}
                Close={false}
                onClick={() => on历史点击?.(item)}
              >
                {item.label}
              </Chips>
            ))}
          </ListContainer>
          {显示展开 ? (
            <button
              aria-label="展开更多搜索历史"
              className="music-search-history__expand"
              onClick={on展开点击}
              type="button"
            >
              <HMSymbolIcon
                className="music-search-history__chevron-icon"
                name="chevron_down"
                size={24}
              />
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

export default MusicSearchHistory
