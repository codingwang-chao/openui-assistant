const floatingSelectPhoneSizes = ["Medium", "Small"] as const

const floatingSelectPhoneStates = [
  "Enabled",
  "Hover",
  "Pressed",
  "Focus",
  "Disabled",
] as const

const floatingSelectPhoneOpacities = ["弱", "降档", "高", "标准"] as const

type FloatingSelectPhoneSize = (typeof floatingSelectPhoneSizes)[number]
type FloatingSelectPhoneState = (typeof floatingSelectPhoneStates)[number]
type FloatingSelectPhoneOpacity = (typeof floatingSelectPhoneOpacities)[number]

export {
  floatingSelectPhoneOpacities,
  floatingSelectPhoneSizes,
  floatingSelectPhoneStates,
}

export type {
  FloatingSelectPhoneOpacity,
  FloatingSelectPhoneSize,
  FloatingSelectPhoneState,
}
