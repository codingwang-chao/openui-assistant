export const floatingTextSelection语言Options = ["中文", "英文"] as const

export const floatingTextSelection通透度Options = ["标准"] as const

export type FloatingTextSelection语言 =
  (typeof floatingTextSelection语言Options)[number]

export type FloatingTextSelection通透度 =
  (typeof floatingTextSelection通透度Options)[number]

export const floatingTextSelectionLabels = {
  中文: ["剪切", "复制", "全选", "翻译", "分享"],
  英文: ["CUT", "COPY", "SELECT ALL"],
} satisfies Record<FloatingTextSelection语言, readonly string[]>
