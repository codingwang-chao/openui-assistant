import type { ComponentPropsWithoutRef } from "react"

import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./text-selection-handle.css"
import {
  type TextSelectionHandle属性,
  textSelectionHandle属性Options,
} from "./text-selection-handle.constants"

export interface TextSelectionHandleProps
  extends ComponentPropsWithoutRef<"div"> {
  /**
   * Pixso `属性 1`：文本选择手柄类型。
   *
   * - `"Hander bottom"` — 底部手柄（选择结束端，圆圈在下）
   * - `"Hander top"` — 顶部手柄（选择起始端，圆圈在上）
   *
   * 省略时同时渲染两个手柄（与 Pixso 画板一致）。
   */
  属性?: TextSelectionHandle属性
}

/* ---- SVG path data (from Pixso Boolean_operation exports, item-id 5314:19590) ---- */

/** Hander bottom — pin with circle at bottom (19×40) */
const HANDER_BOTTOM_PATH =
  "M9.75 0C9.33579 0 9 0.335786 9 0.75L9 21.0129C3.98572 21.2729 0 25.421 0 30.5C0 35.7467 4.25329 40 9.5 40C14.7467 40 19 35.7467 19 30.5C19 25.591 15.2767 21.5517 10.5 21.052L10.5 0.75C10.5 0.335786 10.1642 0 9.75 0ZM2 30.5C2 26.3579 5.35786 23 9.5 23C13.6421 23 17 26.3579 17 30.5C17 34.6421 13.6421 38 9.5 38C5.35786 38 2 34.6421 2 30.5Z"

/** Hander top — pin with circle at top (19×40) */
const HANDER_TOP_PATH =
  "M0 9.5C0 4.25329 4.25329 0 9.5 0C14.7467 0 19 4.25329 19 9.5C19 14.409 15.2767 18.4483 10.5 18.948L10.5 39.25C10.5 39.6642 10.1642 40 9.75 40C9.33579 40 9 39.6642 9 39.25L9 18.9871C3.98572 18.7271 0 14.579 0 9.5ZM2 9.5C2 5.35786 5.35786 2 9.5 2C13.6421 2 17 5.35786 17 9.5C17 13.6421 13.6421 17 9.5 17C5.35786 17 2 13.6421 2 9.5Z"

/**
 * TextSelectionHandle — 文本选择手柄
 *
 * Pixso 来源：`https://pixso.cn/app/design/HA_e8I2mE7Oa0b5ZoeokSA?item-id=5314:19590`
 * 节点：Textselection-Hander bottom (94×73 Frame)
 *
 * 1:1 还原关键参数：
 * - 双柄容器：94×73, bg white
 * - 单个手柄：19×40
 * - Hander bottom 坐标：(21, 16) — 圆圈在下，拖拽选择结束端
 * - Hander top 坐标：(64, 16) — 圆圈在上，拖拽选择起始端
 * - 填充色：`Light/brand` → `var(--harmony-brand, rgba(10, 89, 247, 1))`
 */
function TextSelectionHandle({
  属性,
  className,
  ...props
}: TextSelectionHandleProps) {
  const showBottom = !属性 || 属性 === "Hander bottom"
  const showTop = !属性 || 属性 === "Hander top"
  const isStandalone = 属性 !== undefined

  return (
    <div
      className={cn(
        "hm-text-selection-handle",
        isStandalone && "hm-text-selection-handle--standalone",
        c2dClass("TextSelectionHandle", {
          属性,
        }),
        className,
      )}
      role="presentation"
      aria-label={
        属性 === "Hander bottom"
          ? "文本选择底部手柄"
          : 属性 === "Hander top"
            ? "文本选择顶部手柄"
            : "文本选择手柄"
      }
      {...props}
    >
      {showBottom && (
        <svg
          className="hm-text-selection-handle__icon hm-text-selection-handle__icon--bottom"
          viewBox="0 0 19 40"
          width="19"
          height="40"
          fill="none"
          aria-hidden="true"
        >
          <path
            d={HANDER_BOTTOM_PATH}
            fill="currentColor"
            fillRule="evenodd"
          />
        </svg>
      )}
      {showTop && (
        <svg
          className="hm-text-selection-handle__icon hm-text-selection-handle__icon--top"
          viewBox="0 0 19 40"
          width="19"
          height="40"
          fill="none"
          aria-hidden="true"
        >
          <path
            d={HANDER_TOP_PATH}
            fill="currentColor"
            fillRule="evenodd"
          />
        </svg>
      )}
    </div>
  )
}

export { TextSelectionHandle }
export { textSelectionHandle属性Options }
export type { TextSelectionHandle属性 }
