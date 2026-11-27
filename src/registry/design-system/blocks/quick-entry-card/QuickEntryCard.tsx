import type { ReactNode } from "react"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import "./quick-entry-card.css"

export interface QuickEntryItem {
  icon: ReactNode
  label: string
  count?: string
}

export interface QuickEntryCardProps {
  items: QuickEntryItem[]
}

/** 水平可滚动快捷入口卡片 (328×104px) */
function QuickEntryCard({ items }: QuickEntryCardProps) {
  return (
    <div className="mine-zhibanji__quick-entry">
      <ListContainer className="mine-zhibanji__quick-entry-scroll">
        {items.map((item, i) => (
          <div key={i} className="pixso-list-item mine-zhibanji__quick-entry-item">
            <div className="mine-zhibanji__quick-entry-icon">{item.icon}</div>
            <span className="mine-zhibanji__quick-entry-label">{item.label}</span>
            {item.count && (
              <span className="mine-zhibanji__quick-entry-count">{item.count}</span>
            )}
          </div>
        ))}
      </ListContainer>
    </div>
  )
}

export { QuickEntryCard }
