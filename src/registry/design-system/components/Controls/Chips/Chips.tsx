import type { ButtonHTMLAttributes, ReactNode } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./chips.css"

/* ============================================================
   Chips — 单个标签/芯片组件
   Pixso 来源: https://pixso.cn/app/design/HA_e8I2mE7Oa0b5ZoeokSA?item-id=5313:49
   1:1 还原自 DSL get_node_dsl (itemId=5313:49) + get_screenshot
   ============================================================ */

const chipsStates = ["Enabled", "Hover", "Pressed", "Focus", "Disabled"] as const
type ChipsState = (typeof chipsStates)[number]

export { chipsStates }
export type { ChipsState }

export interface ChipsProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** 显示关闭图标 (DSL: visible_66_1 / Close) */
  Close?: boolean
  /** 显示前置图标 (DSL: visible_2260_1 / icon) */
  icon?: boolean
  /** 状态 (DSL: 状态=Enabled|Hover|Pressed|Focus|Disabled) */
  状态?: ChipsState
  /** 芯片文本 */
  children?: ReactNode
  /** 自定义前置图标元素 */
  iconElement?: ReactNode
  /** 关闭按钮 aria-label */
  closeLabel?: string
  /** 关闭回调 */
  onClose?: () => void
}

/* Star HM Symbol — Pixso 默认前置图标 (DSL: icon guid 2260:9754, U+F004E) */
function StarIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={cn("chips__icon-svg", className)} name="star" size={16} />
}

/* Xmark SVG icon — matches Pixso `.cancel` component (guid: 66:22740 / 516:12430) */
function XmarkIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={cn("chips__close-svg", className)} name="xmark" size={16} />
}

function Chips({
  Close = true,
  icon: showIcon = true,
  状态: state,
  children = "Tabs",
  iconElement,
  className,
  disabled,
  closeLabel = "Remove",
  onClose,
  onClick,
  ...props
}: ChipsProps) {
  const isDisabled = state === "Disabled" || disabled

  const handleCloseClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.stopPropagation()
    onClose?.()
  }

  return (
    <button
      type="button"
      disabled={isDisabled}
      className={cn("chips", className)}
      data-state={state ?? (isDisabled ? "Disabled" : "Enabled")}
      data-close={Close}
      data-icon={showIcon}
      aria-disabled={isDisabled || undefined}
      onClick={isDisabled ? undefined : onClick}
      {...props}
    >
      {/* Leading icon — visible when icon=true (DSL: visible_2260_1) */}
      {showIcon ? (
        <span className="chips__icon" aria-hidden="true">
          {iconElement ?? <StarIcon />}
        </span>
      ) : null}

      {/* Text label */}
      <span className="chips__text">{children}</span>

      {/* Close button — visible when Close=true (DSL: visible_66_1) */}
      {Close ? (
        <span
          className="chips__close"
          role="button"
          tabIndex={isDisabled ? -1 : 0}
          aria-label={closeLabel}
          onClick={isDisabled ? undefined : handleCloseClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              e.stopPropagation()
              if (!isDisabled) {
                handleCloseClick(e as unknown as React.MouseEvent<HTMLSpanElement>)
              }
            }
          }}
        >
          <XmarkIcon />
        </span>
      ) : null}
    </button>
  )
}

export { Chips }
export default Chips
