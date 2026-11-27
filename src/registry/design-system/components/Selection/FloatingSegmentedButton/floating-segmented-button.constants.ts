export const floatingSegmentedButton组数 = [2, 3, 4, 5] as const
export const floatingSegmentedButton通透度 = ["弱", "标准", "强", "降档"] as const
export const floatingSegmentedButtonItem状态 = [
  "Enable",
  "activated",
  "Selected",
] as const

export type FloatingSegmentedButton组数 =
  (typeof floatingSegmentedButton组数)[number]
export type FloatingSegmentedButton通透度 =
  (typeof floatingSegmentedButton通透度)[number]
export type FloatingSegmentedButtonItem状态 =
  (typeof floatingSegmentedButtonItem状态)[number]
