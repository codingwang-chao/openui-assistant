const floatingSearchSecondPagePhoneOpacityOptions = [
  "标准",
  "强",
  "降档",
  "弱",
] as const

type FloatingSearchSecondPagePhoneOpacity =
  (typeof floatingSearchSecondPagePhoneOpacityOptions)[number]

export { floatingSearchSecondPagePhoneOpacityOptions }

export type { FloatingSearchSecondPagePhoneOpacity }
