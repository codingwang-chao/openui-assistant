import type { ComponentPropsWithoutRef } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./floating-alphabet-indexer-lable.css"

export const floatingAlphabetIndexerLableTypes = ["Latin", "cn"] as const
export const floatingAlphabetIndexerLableOpacities = [
  "标准",
  "强",
  "降档",
  "弱",
] as const

export type FloatingAlphabetIndexerLableType =
  (typeof floatingAlphabetIndexerLableTypes)[number]
export type FloatingAlphabetIndexerLableOpacity =
  (typeof floatingAlphabetIndexerLableOpacities)[number]

export interface FloatingAlphabetIndexerLableProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** Pixso DSL 属性: 类型 — Latin (圆形字母按钮) | cn (竖条中文索引) */
  类型?: FloatingAlphabetIndexerLableType
  /** Pixso DSL 属性: 通透度 — 标准 | 强 | 降档 | 弱。保留以兼容旧调用，取值被忽略，材质固定标准档 Light/Blur/FLOATING_THICK */
  通透度?: FloatingAlphabetIndexerLableOpacity
  /** Latin 类型展示的当前索引值 */
  value?: string
  /** cn 类型展示的索引项，默认保持 Pixso 样本值 */
  items?: readonly CnIndexItem[]
  /** cn 类型当前激活项索引；未传时读取 items 中的 activated 状态 */
  activeIndex?: number
  /** cn 索引项点击回调 */
  onItemSelect?: (item: CnIndexItem, index: number) => void
}

/** cn 索引项 */
export type CnIndexItem = {
  text: string
  /** Pixso DSL 属性: 状态 — enabled (默认) | activated (选中态: 蓝字 + 灰底) */
  状态?: "activated" | "enabled"
}

const defaultCnItems: readonly CnIndexItem[] = [
  { text: "G", 状态: "activated" },
  { text: "古", 状态: "enabled" },
  { text: "顾", 状态: "enabled" },
]

function FloatingAlphabetIndexerLableCn({
  activeIndex,
  items,
  onItemSelect,
}: {
  activeIndex?: number
  items: readonly CnIndexItem[]
  onItemSelect?: (item: CnIndexItem, index: number) => void
}) {
  return (
    <div className="hm-floating-alphabet-indexer-lable__cn-panel">
      {items.map((item, index) => {
        const isActive =
          activeIndex === undefined
            ? item.状态 === "activated"
            : index === activeIndex

        return (
          <button
            aria-pressed={isActive}
            className={cn(
              "hm-floating-alphabet-indexer-lable__cn-item",
              isActive &&
                "hm-floating-alphabet-indexer-lable__cn-item--activated",
            )}
            key={`${item.text}-${index}`}
            onClick={() => onItemSelect?.(item, index)}
            type="button"
          >
            <span className="hm-floating-alphabet-indexer-lable__text">
              {item.text}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function FloatingAlphabetIndexerLableLatin({ value }: { value: string }) {
  return (
    <div className="hm-floating-alphabet-indexer-lable__latin-chip">
      <span className="hm-floating-alphabet-indexer-lable__text">{value}</span>
    </div>
  )
}

/**
 * FloatingAlphabetIndexerLable — 浮动字母索引标签
 *
 * Pixso 来源: https://pixso.cn/app/design/HA_e8I2mE7Oa0b5ZoeokSA?item-id=5317:20448
 *
 * 1:1 还原 Pixso AlphabetIndexer-Lable 组件:
 * - Latin: 圆形玻璃按钮 (56×56, cornerRadius 28)
 * - cn: 竖条中文索引 (66×178, cornerRadius 36)
 * - 材质固定为标准档 Light/Blur/FLOATING_THICK (2 填充层 + 8 效果层)
 * - `通透度` prop 保留以兼容旧调用，取值被忽略
 */
export function FloatingAlphabetIndexerLable({
  类型 = "Latin",
  通透度 = "标准",
  value = "G",
  items = defaultCnItems,
  activeIndex,
  onItemSelect,
  className,
  ...props
}: FloatingAlphabetIndexerLableProps) {
  return (
    <div
      className={cn(
        "hm-floating-alphabet-indexer-lable",
        "hm-material-style-layer-floating-thick-effect-1",
        `hm-floating-alphabet-indexer-lable--type-${类型.toLowerCase()}`,
        className,
      )}
      data-type={类型}
      data-opacity={通透度}
      {...props}
    >
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-3" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-4" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-5" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-6" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-7" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-8" />
      {类型 === "cn" ? (
        <FloatingAlphabetIndexerLableCn
          activeIndex={activeIndex}
          items={items}
          onItemSelect={onItemSelect}
        />
      ) : (
        <FloatingAlphabetIndexerLableLatin value={value} />
      )}
    </div>
  )
}
