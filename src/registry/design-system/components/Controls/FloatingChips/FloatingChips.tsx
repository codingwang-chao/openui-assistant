import type { ButtonHTMLAttributes, ReactNode } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./floating-chips.css"
import type { FloatingChipsState, FloatingChips通透度 } from "./floating-chips.constants"

export interface FloatingChipsProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** DSL: visible_66_1 / Close */
  Close?: boolean
  /** DSL: visible_2260_1 / icon */
  icon?: boolean
  /** DSL: 状态=Enabled|Hover|Pressed|Focus|Disabled */
  状态?: FloatingChipsState
  /** DSL: 通透度=标准 */
  通透度?: FloatingChips通透度
  children?: ReactNode
  iconElement?: ReactNode
  closeLabel?: string
  onClose?: () => void
}

function StarIcon({ className }: { className?: string }) {
  return (
    <HMSymbolIcon
      className={cn("hm-floating-chips__icon-svg", className)}
      name="star"
      size={16}
    />
  )
}

function XmarkIcon({ className }: { className?: string }) {
  return (
    <HMSymbolIcon
      className={cn("hm-floating-chips__close-svg", className)}
      name="xmark"
      size={16}
    />
  )
}

function FloatingChips({
  Close = true,
  icon: showIcon = true,
  状态 = "Enabled",
  通透度 = "标准",
  children = "Tabs",
  iconElement,
  className,
  disabled,
  closeLabel = "Remove",
  onClose,
  onClick,
  ...props
}: FloatingChipsProps) {
  const resolvedState = disabled ? "Disabled" : 状态
  const isDisabled = resolvedState === "Disabled"

  const handleCloseClick = (event: React.MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation()
    onClose?.()
  }

  return (
    <button
      aria-disabled={isDisabled || undefined}
      className={cn(
        "hm-floating-chips",
        "hm-material-style-layer-floating-ultra-thin-effect-2",
        c2dClass("FloatingChips", {
          Close: String(Close),
          icon: String(showIcon),
          状态: resolvedState,
          通透度,
        }),
        className,
      )}
      data-close={Close}
      data-icon={showIcon}
      data-opacity={通透度}
      data-state={resolvedState}
      disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
      type="button"
      {...props}
    >
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-fill-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-fill-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-3" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-4" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-5" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-6" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-7" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-8" />
      <span className="hm-floating-chips__content">
        {showIcon ? (
          <span aria-hidden="true" className="hm-floating-chips__icon">
            {iconElement ?? <StarIcon />}
          </span>
        ) : null}
        <span className="hm-floating-chips__text">{children}</span>
        {Close ? (
          <span
            aria-label={closeLabel}
            className="hm-floating-chips__close"
            onClick={isDisabled ? undefined : handleCloseClick}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault()
                event.stopPropagation()
                if (!isDisabled) {
                  onClose?.()
                }
              }
            }}
            role="button"
            tabIndex={isDisabled ? -1 : 0}
          >
            <XmarkIcon />
          </span>
        ) : null}
      </span>
    </button>
  )
}

export { FloatingChips }
export type { FloatingChipsState, FloatingChips通透度 }
export default FloatingChips
