const progressBarCacheOptions = [false, true] as const

type ProgressBarCacheOption = (typeof progressBarCacheOptions)[number]

export { progressBarCacheOptions }
export type { ProgressBarCacheOption }
