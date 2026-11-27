import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import { cn } from "@/registry/design-system/lib/utils"

import "./filter-chips.css"

/* ─── Types ─── */

export interface FilterOption {
  id: string
  label: string
  active?: boolean
}

export interface FilterRow {
  id: string
  label: string
  options: FilterOption[]
}

export interface FilterChipsProps {
  className?: string
  /** 筛选行数据 */
  filters?: FilterRow[]
  /** 筛选选项点击 */
  onFilterChange?: (rowId: string, optionId: string) => void
}

/* ─── Default Data ─── */

export const defaultFilterChips: FilterRow[] = [
  {
    id: "rating",
    label: "评分",
    options: [
      { id: "rating", label: "评分", active: true },
      { id: "newest", label: "最新" },
      { id: "hottest", label: "最热" },
      { id: "latest-release", label: "最新上架" },
      { id: "highest-rated", label: "最高评分" },
      { id: "classic", label: "经典" },
      { id: "popular", label: "大众好评" },
      { id: "niche", label: "小众精选" },
      { id: "award", label: "获奖影片" },
    ],
  },
  {
    id: "year",
    label: "年份",
    options: [
      { id: "year", label: "年份", active: true },
      { id: "2025", label: "2025" },
      { id: "2024", label: "2024" },
      { id: "2023", label: "2023" },
      { id: "2022", label: "2022" },
      { id: "2021", label: "2021" },
      { id: "2020", label: "2020" },
      { id: "older", label: "更早" },
      { id: "all-years", label: "全部年份" },
    ],
  },
  {
    id: "region",
    label: "地区",
    options: [
      { id: "region", label: "地区", active: true },
      { id: "china-mainland", label: "中国大陆" },
      { id: "china-hk-tw", label: "中国港台" },
      { id: "western", label: "欧美" },
      { id: "korea", label: "韩国" },
      { id: "japan", label: "日本" },
      { id: "india", label: "印度" },
      { id: "thailand", label: "泰国" },
      { id: "other", label: "其他" },
    ],
  },
  {
    id: "member",
    label: "会员",
    options: [
      { id: "member", label: "会员", active: true },
      { id: "free", label: "免费" },
      { id: "vip-exclusive", label: "VIP 专享" },
      { id: "trial", label: "试看" },
      { id: "purchase", label: "付费购买" },
      { id: "rental", label: "租赁" },
      { id: "package", label: "套餐包含" },
    ],
  },
  {
    id: "genre",
    label: "类型",
    options: [
      { id: "genre", label: "类型", active: true },
      { id: "comedy", label: "喜剧" },
      { id: "romance", label: "爱情" },
      { id: "drama", label: "剧情" },
      { id: "action", label: "动作" },
      { id: "scifi", label: "科幻" },
      { id: "animation", label: "动画" },
      { id: "thriller", label: "悬疑" },
      { id: "documentary", label: "纪录片" },
    ],
  },
  {
    id: "platform",
    label: "华为视频",
    options: [
      { id: "huawei", label: "华为视频", active: true },
      { id: "tencent", label: "腾讯" },
      { id: "youku", label: "优酷" },
      { id: "mango", label: "芒果TV" },
      { id: "iqiyi", label: "爱奇艺" },
      { id: "bilibili", label: "哔哩哔哩" },
      { id: "sohu", label: "搜狐" },
      { id: "letv", label: "乐视" },
      { id: "pptv", label: "PPTV" },
    ],
  },
]

/* ─── Sub-components ─── */

export function FilterChip({
  option,
  onClick,
  className,
}: {
  option: FilterOption
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      className={cn(
        "filter-chips__chip",
        option.active ? "filter-chips__chip--active" : "filter-chips__chip--inactive",
        className,
      )}
      onClick={onClick}
    >
      {option.label}
    </button>
  )
}

/* ─── Main Component ─── */

export function FilterChips({
  className,
  filters = defaultFilterChips,
  onFilterChange,
}: FilterChipsProps) {
  return (
    <ListContainer className={cn("filter-chips", className)}>
      {filters.map((row) => (
        <ListContainer key={row.id} className="pixso-list-item filter-chips__row">
          {row.options.map((option) => (
            <FilterChip
              className="pixso-list-item"
              key={option.id}
              option={option}
              onClick={() => onFilterChange?.(row.id, option.id)}
            />
          ))}
        </ListContainer>
      ))}
    </ListContainer>
  )
}

export default FilterChips
