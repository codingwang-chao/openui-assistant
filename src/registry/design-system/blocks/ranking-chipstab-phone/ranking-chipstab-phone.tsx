import { useState } from "react"

import { cn } from "@/registry/design-system/lib/utils"
import { ChipsTab } from "@/registry/design-system/components/Navigation/ChipsTab"
import type { ChipsTabPhoneItem } from "@/registry/design-system/components/Navigation/ChipsTab"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"

import "./ranking-chipstab-phone.css"

/* ─── Types ─── */

export interface RankingChipsTabPhoneProps {
  /** ChipsTab 页签数据 (默认来自 Pixso: 综合榜/电视剧榜/电影榜/综艺榜) */
  chipsTabItems?: ChipsTabPhoneItem[]
  /** 当前激活的页签 key (受控模式) */
  chipsTabActiveKey?: string
  /** 默认激活的页签 key (非受控模式) */
  chipsTabDefaultActiveKey?: string
  /** 页签切换回调 */
  onChipsTabChange?: (key: string, item: ChipsTabPhoneItem) => void
  /** 自定义类名 */
  className?: string
}

/* ─── Pixso 源文件默认页签 — design_to_code (59:169) ─── */

export const DEFAULT_RANKING_CHIPS_TABS: ChipsTabPhoneItem[] = [
  { key: "all", label: "综合榜" },
  { key: "tv", label: "电视剧榜" },
  { key: "movie", label: "电影榜" },
  { key: "variety", label: "综艺榜" },
]

/* ─── Main Component
   Pixso 1:1 — get_node_dsl + design_to_code + get_screenshot
   DSL: FRAME "容器 29954" (59:169) 360×64px, INSTANCE "类型=tab" (59:125) 360×56px
   component 2:66757, 4 tabs: 综合榜(activated)/电视剧榜/电影榜/综艺榜
   ═══════════════════════════════════════════ */

export function RankingChipsTabPhone({
  chipsTabItems = DEFAULT_RANKING_CHIPS_TABS,
  chipsTabActiveKey,
  chipsTabDefaultActiveKey,
  onChipsTabChange,
  className,
}: RankingChipsTabPhoneProps) {
  const [internalActiveKey, setInternalActiveKey] = useState(
    chipsTabDefaultActiveKey ?? chipsTabItems[0]?.key,
  )
  const currentActiveKey = chipsTabActiveKey ?? internalActiveKey

  return (
    <nav
      className={cn("pixso-chips-tab-phone", "rct", className)}
      data-type="tab"
      data-bar-material="标准"
      aria-label="Chips tabs"
    >
      <div className="pixso-chips-tab-phone__viewport" role="tablist">
        <ListContainer className="pixso-chips-tab-list pixso-chips-tab-phone__rail">
          {chipsTabItems.map((item) => {
            const isActive = item.key === currentActiveKey

            return (
              <ChipsTab
                key={item.key}
                className="pixso-list-item"
                类型="tab"
                状态={isActive ? "activated" : "enable"}
                通透度="默认"
                num={false}
                icon={false}
                disabled={item.disabled}
                onClick={() => {
                  if (item.disabled) {
                    return
                  }
                  if (chipsTabActiveKey === undefined) {
                    setInternalActiveKey(item.key)
                  }
                  onChipsTabChange?.(item.key, item)
                }}
              >
                {item.label}
              </ChipsTab>
            )
          })}
        </ListContainer>
      </div>
    </nav>
  )
}

export default RankingChipsTabPhone
