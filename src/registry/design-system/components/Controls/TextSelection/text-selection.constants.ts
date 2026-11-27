export const textSelection语言Options = ["中文", "英文"] as const
export const textSelection尺寸Options = [40, 32, 28] as const

export type TextSelection语言 = (typeof textSelection语言Options)[number]
export type TextSelection尺寸 = (typeof textSelection尺寸Options)[number]

/** Action item: text label displayed in the toolbar */
export interface TextSelectionAction {
  label: string
}

/** Chinese (中文): 5 text buttons + more icon */
export const textSelectionActions中文: readonly TextSelectionAction[] = [
  { label: "全选" },
  { label: "复制" },
  { label: "剪切" },
  { label: "粘贴" },
  { label: "选择" },
]

/** English (英文): 4 text buttons + more icon */
export const textSelectionActions英文: readonly TextSelectionAction[] = [
  { label: "Select All" },
  { label: "Copy" },
  { label: "Cut" },
  { label: "Paste" },
]

export function getActionsFor语言(语言: TextSelection语言): readonly TextSelectionAction[] {
  return 语言 === "中文" ? textSelectionActions中文 : textSelectionActions英文
}
