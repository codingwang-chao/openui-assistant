import type { ComponentPropsWithoutRef } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./text-selection.css"
import {
  type TextSelection语言,
  getActionsFor语言,
} from "./text-selection.constants"

export interface TextSelectionProps extends ComponentPropsWithoutRef<"div"> {
  /** Pixso `语言`：菜单语言变体，决定按钮数量和文案 */
  语言?: TextSelection语言
}

/**
 * TextSelection — 文本选择浮动菜单栏
 *
 * Pixso 来源：`https://pixso.cn/app/design/HA_e8I2mE7Oa0b5ZoeokSA?item-id=5311:19644`
 * 组件集：Textselection-Menu-Phone
 *
 * 1:1 还原关键参数：
 * - 中文：362×40，英文：320×40（容器自适应宽度，固定高度 40px）
 * - 圆角 20px, 背景 rgba(255,255,255,0.9) / COMPONENT_ULTRA_THICK
 * - 背景模糊 ~27px (DSL BACKGROUND_BLUR radius 54.37 / 2)
 * - 外阴影 0 2px 30px rgba(0,0,0,0.13)
 * - 水平布局 gap 10px, padding 0 6px 0 18px
 * - 文字按钮 HarmonyHeiTi 14px Medium, color font_primary
 * - 右端更多按钮 40×40 圆形 icon (dot_grid_2x2)
 */
function TextSelection({
  语言 = "中文",
  className,
  ...props
}: TextSelectionProps) {
  const actions = getActionsFor语言(语言)

  return (
    <div
      className={cn(
        "hm-text-selection",
        c2dClass("TextSelection", {
          语言,
        }),
        className,
      )}
      data-language={语言}
      role="toolbar"
      aria-label={语言 === "中文" ? "文本选择工具栏" : "Text selection toolbar"}
      {...props}
    >
      {actions.map((action, index) => (
        <button
          className="hm-text-selection__item"
          key={`${语言}-${action.label}-${index}`}
          type="button"
        >
          {action.label}
        </button>
      ))}
      <button
        className="hm-text-selection__more"
        type="button"
        aria-label={语言 === "中文" ? "更多" : "More"}
      >
        <HMSymbolIcon
          className="hm-text-selection__more-glyph"
          name="dot_grid_2x2"
          size={24}
        />
      </button>
    </div>
  )
}

export { TextSelection }
export type { TextSelection语言 }
