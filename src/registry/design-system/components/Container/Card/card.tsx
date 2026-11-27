/* eslint-disable react-refresh/only-export-components */
import type { ComponentPropsWithoutRef, ReactNode } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./card.css"
import { type Card尺寸, card尺寸Options } from "./card.constants"

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  /** 卡片尺寸变体，对应 Pixso DSL 属性 `尺寸` */
  尺寸?: Card尺寸
  /** 自定义内容；不传则显示空白卡片（仅含装饰性图标按钮） */
  children?: ReactNode
  /** 隐藏右下角图标按钮（Mini 尺寸左右各一个） */
  hideIconButton?: boolean
}

const sizeClasses: Record<Card尺寸, string> = {
  Max: "hm-card--max",
  Larger: "hm-card--larger",
  Medium: "hm-card--medium",
  Small: "hm-card--small",
  Mini: "hm-card--mini",
}

function CardIconButton() {
  return (
    <span className="hm-card__icon-button" aria-hidden="true">
      <span className="hm-card__icon-button-bg" />
      <HMSymbolIcon className="hm-card__icon-glyph" name="square_dashed" size={24} />
    </span>
  )
}

function Card({
  尺寸 = "Medium",
  children,
  hideIconButton = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn("hm-card", sizeClasses[尺寸], className)}
      data-size={尺寸}
      {...props}
    >
      {children}
      {!hideIconButton && 尺寸 === "Mini" ? (
        <>
          <span className="hm-card__icon-button hm-card__icon-button--left" aria-hidden="true">
            <span className="hm-card__icon-button-bg" />
            <HMSymbolIcon className="hm-card__icon-glyph" name="square_dashed" size={24} />
          </span>
          <span className="hm-card__icon-button hm-card__icon-button--right" aria-hidden="true">
            <span className="hm-card__icon-button-bg" />
            <HMSymbolIcon className="hm-card__icon-glyph" name="square_dashed" size={24} />
          </span>
        </>
      ) : (
        !hideIconButton && <CardIconButton />
      )}
    </div>
  )
}

export { Card, card尺寸Options }
