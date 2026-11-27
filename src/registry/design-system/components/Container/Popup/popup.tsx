import type { HTMLAttributes, ReactNode } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./popup.css"

/**
 * Popup 气泡弹出框
 *
 * Pixso: https://pixso.cn/app/design/HA_e8I2mE7Oa0b5ZoeokSA?item-id=5322:68
 *
 * 玻璃质感（Glass Morphism）气泡容器，带方向性箭头指示。
 * 箭头与矩形背景使用相同材质（background + backdrop-filter），
 * 通过旋转正方形与矩形边缘交叠实现一体化。
 *
 * 12 种变体：方向（Left/Right/Up/Down）× 箭头位置（1/2/3）。
 */

/** 箭头方向（DSL: 方向） */
const PopupDirections = ["Left", "Right", "Up", "Down"] as const
type PopupDirection = (typeof PopupDirections)[number]

/** 箭头位置：1=起始端, 2=居中, 3=末尾端（DSL: 箭头） */
const PopupArrowPositions = ["1", "2", "3"] as const
type PopupArrowPosition = (typeof PopupArrowPositions)[number]

interface PopupProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** 箭头指向方向（DSL: 方向） */
  方向?: PopupDirection
  /** 箭头在边上的位置：1=起始端, 2=居中, 3=末尾端（DSL: 箭头） */
  箭头?: PopupArrowPosition
  /** 是否显示箭头（DSL: Arrow visible） */
  arrow?: boolean
  /** 是否启用玻璃质感（backdrop-filter blur），inline 场景设为 false */
  glass?: boolean
  /** 弹出框内容 */
  children?: ReactNode
}

function Popup({
  方向 = "Up",
  箭头 = "1",
  arrow = true,
  glass = true,
  children,
  className,
  ...props
}: PopupProps) {
  return (
    <div
      className={cn(
        "popup",
        !arrow && "popup--no-arrow",
        !glass && "popup--no-glass",
        className,
      )}
      {...props}
    >
      {/* 玻璃质感背景层 */}
      <div className="popup__bg" />

      {/* 箭头：旋转正方形，与背景同材质 — 交叠融合为一体 */}
      {arrow && (
        <div
          className={cn(
            "popup__arrow",
            `popup__arrow--${方向.toLowerCase()}`,
            `popup__arrow--pos-${箭头}`,
          )}
        />
      )}

      {/* 内容 */}
      <div className="popup__content">{children}</div>
    </div>
  )
}

export { Popup, PopupDirections, PopupArrowPositions }
export type { PopupProps, PopupDirection, PopupArrowPosition }
