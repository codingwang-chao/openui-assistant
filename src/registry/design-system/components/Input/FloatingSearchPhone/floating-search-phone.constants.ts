const floatingSearchPhoneSearchOptions = ["OFF", "ON"] as const

const floatingSearchPhoneStateOptions = [
  "Normal",
  "Hover",
  "Press",
  "Focus",
  "Actived",
  "Typing",
  "Output",
  "icon hover",
  "icon focus",
  "icon press",
] as const

const floatingSearchPhoneOpacityOptions = [
  "标准",
  "强",
  "降档",
  "弱",
] as const

type FloatingSearchPhoneSearch =
  (typeof floatingSearchPhoneSearchOptions)[number]
type FloatingSearchPhoneState =
  (typeof floatingSearchPhoneStateOptions)[number]
type FloatingSearchPhoneOpacity =
  (typeof floatingSearchPhoneOpacityOptions)[number]

export {
  floatingSearchPhoneSearchOptions,
  floatingSearchPhoneStateOptions,
  floatingSearchPhoneOpacityOptions,
}

export type {
  FloatingSearchPhoneSearch,
  FloatingSearchPhoneState,
  FloatingSearchPhoneOpacity,
}
