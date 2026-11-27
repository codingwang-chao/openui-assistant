/** `通透度` 档位。保留以兼容旧调用；取值被忽略，材质固定为标准档 `Light/Blur/FLOATING_THIN`。 */
const floatingSwiperDotPhoneOpacities = ["标准", "强", "降档", "弱"] as const

type FloatingSwiperDotPhoneOpacity =
  (typeof floatingSwiperDotPhoneOpacities)[number]

const floatingSwiperDotPhoneStates = ["Active", "Defaults", "Indicator"] as const

type FloatingSwiperDotPhoneState =
  (typeof floatingSwiperDotPhoneStates)[number]

const floatingSwiperDotPhoneSizes = ["XL", "Large", "Medium", "Small"] as const

type FloatingSwiperDotPhoneSize =
  (typeof floatingSwiperDotPhoneSizes)[number]

export {
  floatingSwiperDotPhoneOpacities,
  floatingSwiperDotPhoneSizes,
  floatingSwiperDotPhoneStates,
}

export type {
  FloatingSwiperDotPhoneOpacity,
  FloatingSwiperDotPhoneSize,
  FloatingSwiperDotPhoneState,
}
