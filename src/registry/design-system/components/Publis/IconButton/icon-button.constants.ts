export const iconButtonOptions = [1, 2, 3] as const
export const iconButton通透度Options = ["材质-标准", "材质-强", "材质-降档"] as const
export const iconButton尺寸Options = [40, 32, 28] as const

export type IconButtonCount = (typeof iconButtonOptions)[number]
export type IconButton通透度 = (typeof iconButton通透度Options)[number]
export type IconButton尺寸 = (typeof iconButton尺寸Options)[number]
