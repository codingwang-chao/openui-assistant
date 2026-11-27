const floatingButtonPhoneSizes = ["Medium", "Small"] as const

const floatingButtonPhoneTypes = [
  "Emphasized",
  "Normal",
  "Warning",
  "Selected",
  "Unselected",
] as const

const floatingButtonPhoneStates = [
  "Enabled",
  "Hover",
  "Pressed",
  "Focus",
  "Loading",
  "Disabled",
] as const

const floatingButtonPhoneOpacities = ["标准", "强", "降档", "弱"] as const

type FloatingButtonPhoneSize = (typeof floatingButtonPhoneSizes)[number]
type FloatingButtonPhoneType = (typeof floatingButtonPhoneTypes)[number]
type FloatingButtonPhoneState = (typeof floatingButtonPhoneStates)[number]
type FloatingButtonPhoneOpacity = (typeof floatingButtonPhoneOpacities)[number]

export {
  floatingButtonPhoneOpacities,
  floatingButtonPhoneSizes,
  floatingButtonPhoneStates,
  floatingButtonPhoneTypes,
}

export type {
  FloatingButtonPhoneOpacity,
  FloatingButtonPhoneSize,
  FloatingButtonPhoneState,
  FloatingButtonPhoneType,
}
