const searchToggleOptions = ["OFF", "ON"] as const

const searchStateOptions = [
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

const searchTransparencyOptions = ["标准", "强", "降档", "弱"] as const

const searchIconButtonStateOptions = [
  "Default",
  "Hover",
  "Pressed",
  "Focus",
] as const

const searchIconButtonRadiusOptions = ["circle", "rounded"] as const

type SearchToggle = (typeof searchToggleOptions)[number]
type SearchState = (typeof searchStateOptions)[number]
type SearchTransparency = (typeof searchTransparencyOptions)[number]
type SearchIconButtonState = (typeof searchIconButtonStateOptions)[number]
type SearchIconButtonRadius = (typeof searchIconButtonRadiusOptions)[number]

export {
  searchToggleOptions,
  searchStateOptions,
  searchTransparencyOptions,
  searchIconButtonStateOptions,
  searchIconButtonRadiusOptions,
}

export type {
  SearchToggle,
  SearchState,
  SearchTransparency,
  SearchIconButtonState,
  SearchIconButtonRadius,
}
