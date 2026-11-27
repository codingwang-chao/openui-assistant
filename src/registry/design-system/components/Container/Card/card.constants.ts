export const card尺寸Options = ["Max", "Larger", "Medium", "Small", "Mini"] as const

export type Card尺寸 = (typeof card尺寸Options)[number]
