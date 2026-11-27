const dpProgressCircleSizes = ["Large", "Medium", "Small"] as const

type DpProgressCircleSize = (typeof dpProgressCircleSizes)[number]

/** Size → container px */
const dpProgressCircleSizeMap: Record<DpProgressCircleSize, number> = {
  Large: 288,
  Medium: 136,
  Small: 88,
}

/** Size → track circle radius (stroke center line) */
const dpProgressCircleRadiusMap: Record<DpProgressCircleSize, number> = {
  Large: 114,
  Medium: 55,
  Small: 35,
}

/** Size → stroke width */
const dpProgressCircleStrokeMap: Record<DpProgressCircleSize, number> = {
  Large: 24,
  Medium: 18,
  Small: 14,
}

/** Size → value font size */
const dpProgressCircleValueFontSizeMap: Record<DpProgressCircleSize, number> = {
  Large: 56,
  Medium: 36,
  Small: 0, // no text in Small
}

/** Size → value line height */
const dpProgressCircleValueLineHeightMap: Record<DpProgressCircleSize, number> = {
  Large: 74,
  Medium: 48,
  Small: 0,
}

/** Blur radius for the shadow arc (Large only) */
const dpProgressCircleShadowBlurLarge = 13.59

export {
  dpProgressCircleSizes,
  dpProgressCircleSizeMap,
  dpProgressCircleRadiusMap,
  dpProgressCircleStrokeMap,
  dpProgressCircleValueFontSizeMap,
  dpProgressCircleValueLineHeightMap,
  dpProgressCircleShadowBlurLarge,
}
export type { DpProgressCircleSize }
