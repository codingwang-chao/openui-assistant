const sliderTypes = [
  "Basic",
  "Scale",
  "Icon",
  "Value with text change",
  "Value",
  "Icon with title",
  "Bubble",
  "Title",
  "Textview",
] as const

const sliderStates = ["Enabled", "Hover", "Focus"] as const
const sliderSeekbarStates = [
  "enabled",
  "icon",
  "focus",
  "hover",
  "Value",
  "Bubble",
  "Scale",
] as const

type SliderType = (typeof sliderTypes)[number]
type SliderState = (typeof sliderStates)[number]
type SliderSeekbarState = (typeof sliderSeekbarStates)[number]
type SliderTrackStyle = "Thick" | "Thin"

export { sliderTypes, sliderStates, sliderSeekbarStates }
export type { SliderType, SliderState, SliderSeekbarState, SliderTrackStyle }
