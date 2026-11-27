const swiperDotTypes = ["OFF", "ON", "带symbol"] as const

const swiperDotCounts = [2, 3, 4, 5, 6] as const

type SwiperDotType = (typeof swiperDotTypes)[number]
type SwiperDotCount = (typeof swiperDotCounts)[number]

export { swiperDotTypes, swiperDotCounts }
export type { SwiperDotType, SwiperDotCount }
