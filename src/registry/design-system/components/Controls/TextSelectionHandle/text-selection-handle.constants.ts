/** Pixso DSL `属性 1` 可选值 — 文本选择手柄类型 */
export const textSelectionHandle属性Options = ["Hander bottom", "Hander top"] as const
export type TextSelectionHandle属性 =
  (typeof textSelectionHandle属性Options)[number]
