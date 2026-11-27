import { useCallback, useState } from "react"
import type { ButtonHTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import {
  type SearchIconButtonRadius,
  type SearchIconButtonState,
} from "./search.constants"
import "./search.css"

interface SearchIconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 组件状态（外部控制）；不传时组件自动管理 */
  状态?: SearchIconButtonState
  /** 圆角类型 */
  圆角?: SearchIconButtonRadius
}

function ArrowLeftIcon() {
  return <HMSymbolIcon name="chevron_left" size={24} />
}

function SearchIconButton({
  状态: externalState,
  圆角: radius = "circle",
  className,
  disabled,
  onClick,
  onFocus,
  onBlur,
  onMouseEnter,
  onMouseLeave,
  ...props
}: SearchIconButtonProps) {
  const isControlled = externalState !== undefined

  const [autoState, setAutoState] = useState<SearchIconButtonState>("Default")
  const state = isControlled ? externalState : autoState
  const isDisabled = disabled === true

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
    },
    [onClick],
  )

  const handleFocus = useCallback(
    (e: React.FocusEvent<HTMLButtonElement>) => {
      onFocus?.(e)
      if (!isControlled) setAutoState("Focus")
    },
    [onFocus, isControlled],
  )

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLButtonElement>) => {
      onBlur?.(e)
      if (!isControlled) setAutoState("Default")
    },
    [onBlur, isControlled],
  )

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      onMouseEnter?.(e)
      if (!isControlled) setAutoState("Hover")
    },
    [onMouseEnter, isControlled],
  )

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      onMouseLeave?.(e)
      if (!isControlled) setAutoState("Default")
    },
    [onMouseLeave, isControlled],
  )

  return (
    <button
      type="button"
      className={cn(
        "hm-search-icon-button",
        `hm-search-icon-button--radius-${radius}`,
        className,
      )}
      data-state={state.toLowerCase()}
      disabled={isDisabled}
      onClick={handleClick}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      <span className="hm-sib__overlay" />
      <span className="hm-sib__icon">
        <ArrowLeftIcon />
      </span>
    </button>
  )
}

export { SearchIconButton }
export type { SearchIconButtonProps }
