export const floatingDialog类型Options = [
  "content",
  "content+button",
  "title+content_single line",
  "title+content_2lines",
  "title+content+2 button",
  "title+content+3 button",
  "progress bar",
  "progress bar+button",
] as const

export const floatingDialog通透度Options = ["标准"] as const

export const floatingDialogMaskOptions = ["on", "off"] as const

export const floatingDialogButtonGroup类型Options = [
  "normal",
  "emphasize",
  "emphasize-port",
] as const

export const floatingDialogButtonGroup个数Options = [1, 2, 3] as const

export type FloatingDialog类型 = (typeof floatingDialog类型Options)[number]
export type FloatingDialog通透度 = (typeof floatingDialog通透度Options)[number]
export type FloatingDialogMask = (typeof floatingDialogMaskOptions)[number]
export type FloatingDialogButtonGroup类型 = (typeof floatingDialogButtonGroup类型Options)[number]
export type FloatingDialogButtonGroup个数 = (typeof floatingDialogButtonGroup个数Options)[number]

export const floatingDialogVariantWidthMap = {
  content: 328,
  "content+button": 328,
  "title+content_single line": 328,
  "title+content_2lines": 328,
  "title+content+2 button": 328,
  "title+content+3 button": 328,
  "progress bar": 328,
  "progress bar+button": 299,
} as const satisfies Record<FloatingDialog类型, number>
