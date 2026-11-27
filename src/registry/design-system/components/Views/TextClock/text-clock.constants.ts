/** TextClock 类型变体 — 与 Pixso DSL 类型= 属性值一致 */
export const textClockTypes = [
  "Number",
  "Center with simplify date",
  "Center",
] as const

export type TextClockType = (typeof textClockTypes)[number]
