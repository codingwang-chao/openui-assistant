/** Pixso `个数` 变体。名称和值必须与 DSL 保持一致。 */
export const floatingTabCounts = ["2", "3", "4", "5", "1+音乐", "多+音乐"] as const

/** 旧实现曾错误暴露的值；仅用于兼容已生成的页面资产。 */
export const floatingTabLegacyCounts = ["1+bar", "多+bar"] as const

export const floatingTabLandOptions = ["OFF"] as const

export const floatingTabMaterials = ["Floating_Thin"] as const

/** `通透度` 档位。保留以兼容旧调用；取值被忽略，材质固定为标准档 `Light/Blur/FLOATING_THIN`。 */
export const floatingTabTransparencyOptions = ["标准", "强", "降档", "弱"] as const

export const floatingTabStates = ["默认"] as const

export const floatingTabLayouts = ["port"] as const

export const floatingTabActivationOptions = ["ON", "OFF"] as const

export const floatingTabDefaultActivation = ["ON", "OFF", "OFF"] as const

export const floatingTabColorModes = ["Light", "Dark", "Transparent"] as const
