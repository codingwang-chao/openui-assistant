const floatingPickerDialogOpacities = ["强", "标准", "降档", "弱"] as const

type FloatingPickerDialogOpacity = (typeof floatingPickerDialogOpacities)[number]

export { floatingPickerDialogOpacities }
export type { FloatingPickerDialogOpacity }
