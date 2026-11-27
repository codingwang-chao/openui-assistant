import type {
  FloatingToggleFilterRow,
  FloatingToggleFilter通透度,
} from "./floating-toggle-filter"

/** DSL: 通透度 — 可选值集合 */
export const floatingToggleFilterOpacityOptions: FloatingToggleFilter通透度[] = [
  "弱",
  "标准",
  "强",
]

/** DSL 截图中的演示数据: 3行 × 4项 */
export const floatingToggleFilterDemoRows: FloatingToggleFilterRow[] = [
  { items: ["全部", "国语", "欧美", "日本"], activeIndex: 0 },
  { items: ["全部", "男歌手", "女歌手", "组合"], activeIndex: 0 },
  { items: ["全部", "说唱", "流行", "民谣"], activeIndex: 2 },
]
