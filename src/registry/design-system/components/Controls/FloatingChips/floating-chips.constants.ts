export const floatingChipsStates = [
  "Enabled",
  "Hover",
  "Pressed",
  "Focus",
  "Disabled",
] as const

export const floatingChipsOpacityOptions = ["标准"] as const

export type FloatingChipsState = (typeof floatingChipsStates)[number]
export type FloatingChips通透度 = (typeof floatingChipsOpacityOptions)[number]
