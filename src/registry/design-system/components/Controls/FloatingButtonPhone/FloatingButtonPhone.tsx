import type { ButtonHTMLAttributes, MouseEvent } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import {
  type FloatingButtonPhoneOpacity,
  type FloatingButtonPhoneSize,
  type FloatingButtonPhoneState,
  type FloatingButtonPhoneType,
} from "./floating-button-phone.constants"
import "./floating-button-phone.css"

const standardMaterialFillLayerClassNames = [
  "hm-material-style-layer-floating-thin-fill-1",
  "hm-material-style-layer-floating-thin-fill-2",
] as const

const standardMaterialEffectLayerClassNames = [
  "hm-material-style-layer-floating-thin-effect-1",
  "hm-material-style-layer-floating-thin-effect-3",
  "hm-material-style-layer-floating-thin-effect-4",
  "hm-material-style-layer-floating-thin-effect-5",
  "hm-material-style-layer-floating-thin-effect-6",
  "hm-material-style-layer-floating-thin-effect-7",
  "hm-material-style-layer-floating-thin-effect-8",
] as const

const standardMaterialLayerClassNames = [
  ...standardMaterialFillLayerClassNames,
  ...standardMaterialEffectLayerClassNames,
] as const

function usesEmphasizeFill(type: FloatingButtonPhoneType) {
  return type === "Emphasized" || type === "Selected"
}

interface FloatingButtonPhoneProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "disabled" | "type"
  > {
  尺寸?: FloatingButtonPhoneSize
  类型?: FloatingButtonPhoneType
  状态?: FloatingButtonPhoneState
  通透度?: FloatingButtonPhoneOpacity
  /**
   * App route/page id emitted after click. Consumers can handle `onNavigate`
   * or listen for the bubbling `hm:navigate` CustomEvent at an app shell.
   */
  navigateTo?: string
  /** Chinese alias for generated pages that keep Pixso-style prop naming. */
  导航目标?: string
  onNavigate?: (target: string, event: MouseEvent<HTMLButtonElement>) => void
}

interface FloatingButtonPhoneNavigateEventDetail {
  source: "FloatingButtonPhone"
  target: string
}

function FloatingButtonPhone({
  尺寸: size = "Medium",
  类型: type = "Emphasized",
  状态: state = "Enabled",
  通透度: opacity = "标准",
  children,
  className,
  navigateTo,
  导航目标: navigationTargetAlias,
  onClick,
  onNavigate,
  ...props
}: FloatingButtonPhoneProps) {
  const disabled = state === "Disabled" || state === "Loading"
  const loading = state === "Loading"
  const label = loading ? getDefaultLabel({ size, state }) : children ?? getDefaultLabel({ size, state })
  const navigationTarget = navigateTo ?? navigationTargetAlias

  const opacityClassName = getOpacityClassName(opacity)
  const useStandardMaterialLayers =
    opacity === "标准" && !usesEmphasizeFill(type)

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)

    if (event.defaultPrevented || disabled || !navigationTarget) return

    onNavigate?.(navigationTarget, event)
    if (event.defaultPrevented || typeof window === "undefined") return

    const navigateEvent = new CustomEvent<FloatingButtonPhoneNavigateEventDetail>(
      "hm:navigate",
      {
        bubbles: true,
        cancelable: true,
        detail: {
          source: "FloatingButtonPhone",
          target: navigationTarget,
        },
      },
    )

    event.currentTarget.dispatchEvent(navigateEvent)
  }

  return (
    <button
      type="button"
      className={cn(
        "hm-floating-button-phone",
        `hm-floating-button-phone--${size.toLowerCase()}`,
        `hm-floating-button-phone--type-${type}`,
        `hm-floating-button-phone--state-${state}`,
        opacityClassName,
        useStandardMaterialLayers &&
          "hm-material-style-layer-floating-thin-effect-2",
        className,
      )}
      aria-disabled={disabled || undefined}
      data-size={size}
      data-state={state}
      data-type={type}
      data-opacity={opacity}
      data-navigation-target={navigationTarget}
      disabled={disabled}
      onClick={handleClick}
      {...props}
    >
      {useStandardMaterialLayers
        ? standardMaterialLayerClassNames.map((layerClassName) => (
            <span
              className={cn("hm-material-style-layer", layerClassName)}
              key={layerClassName}
            />
          ))
        : null}
      <span className="hm-floating-button-phone__content">
        {loading && (
          <svg
            className="hm-floating-button-phone__spinner"
            viewBox="0 0 26 24"
            fill="none"
            aria-hidden="true"
          >
            <g fill="currentColor">
              <path d="M23.5 12C23.5 7.02944 19.4706 3 14.5 3C9.52944 3 5.5 7.02944 5.5 12C5.5 16.9706 9.52944 21 14.5 21C19.4706 21 23.5 16.9706 23.5 12ZM21.5 12C21.5 8.13401 18.366 5 14.5 5C10.634 5 7.5 8.13401 7.5 12C7.5 15.866 10.634 19 14.5 19C18.366 19 21.5 15.866 21.5 12Z" fillRule="evenodd" />
              <circle cx="2.5" cy="14.5" r="2" />
              <circle cx="2" cy="15" r="2" />
            </g>
          </svg>
        )}
        <span className="hm-floating-button-phone__label">{label}</span>
      </span>
    </button>
  )
}

function getOpacityClassName(opacity: FloatingButtonPhoneOpacity) {
  switch (opacity) {
    case "标准":
      return "hm-floating-button-phone--opacity-standard"
    case "强":
      return "hm-floating-button-phone--opacity-strong"
    case "降档":
      return "hm-floating-button-phone--opacity-downshift"
    case "弱":
      return "hm-floating-button-phone--opacity-weak"
  }
}

function getDefaultLabel({
  size,
  state,
}: {
  size: FloatingButtonPhoneSize
  state: FloatingButtonPhoneState
}) {
  if (state === "Loading") {
    return "Loading"
  }

  return size === "Medium" ? "BUTTON" : "BTN"
}

export { FloatingButtonPhone }
export type {
  FloatingButtonPhoneOpacity,
  FloatingButtonPhoneNavigateEventDetail,
  FloatingButtonPhoneProps,
  FloatingButtonPhoneSize,
  FloatingButtonPhoneState,
  FloatingButtonPhoneType,
}
