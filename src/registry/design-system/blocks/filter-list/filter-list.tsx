import React from "react"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"
import { FilterListItem, type FilterListItemData } from "./filter-list-item"
import "./filter-list.css"

/* ── Types ─── */

export interface FilterListProps {
  /** 列表项数据 */
  items?: FilterListItemData[]
  /** 点击列表项回调 */
  onItemClick?: (index: number, item: FilterListItemData) => void
  /** 自定义类名 */
  className?: string
}

/* ── FilterList ─── */

export const FilterList: React.FC<FilterListProps> = ({
  items = [],
  onItemClick,
  className,
}) => {
  return (
    <ListContainer
      className={cn("filter-list", className)}
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        paddingLeft: "16px",
        paddingRight: "16px",
        backgroundColor: "var(--harmony-background-primary)",
      }}
    >
      {items.map((item, index) => (
        <FilterListItem
          className="pixso-list-item"
          key={`${item.title}-${index}`}
          avatarSrc={item.avatarSrc}
          avatarAlt={item.avatarAlt}
          title={item.title}
          showDivider={index < items.length - 1}
          onClick={onItemClick ? () => onItemClick(index, item) : undefined}
        />
      ))}
    </ListContainer>
  )
}

FilterList.displayName = "FilterList"
