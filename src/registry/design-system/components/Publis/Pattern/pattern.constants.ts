/**
 * Pattern — Settings page layout variants
 * Pixso: https://pixso.cn/app/design/HA_e8I2mE7Oa0b5ZoeokSA?item-id=5322:2028
 * DSL field: 设置布局
 */

export const patternLayoutOptions = ["默认", "文本", "卡片", "插画"] as const
export type PatternLayout = (typeof patternLayoutOptions)[number]
