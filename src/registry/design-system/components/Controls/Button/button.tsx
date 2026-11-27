import { useEffect, useState } from "react"
import type { ButtonHTMLAttributes, ReactNode, SVGProps } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./button.css"

const buttonSizes = ["Medium", "Small"] as const
const buttonTypes = ["Emphasized", "Normal", "Warning", "Text", "Selected", "Unselected"] as const
const buttonStates = ["Enabled", "Hover", "Pressed", "Focus", "Loading", "Disabled"] as const

type ButtonSize = (typeof buttonSizes)[number]
type ButtonType = (typeof buttonTypes)[number]
type ButtonState = (typeof buttonStates)[number]

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled" | "type"> {
  尺寸?: ButtonSize
  类型?: ButtonType
  状态?: ButtonState
  children?: ReactNode
}

const labelOverrides: Partial<Record<`${ButtonSize}-${ButtonType}-${ButtonState}`, string>> = {
  "Medium-Text-Enabled": "TEXT BTN",
  "Medium-Text-Hover": "TEXT BTN",
  "Medium-Text-Pressed": "TEXT BTN",
  "Medium-Text-Focus": "TEXT BTN",
  "Medium-Text-Disabled": "TEXT BTN",
}

function Button({
  尺寸: size = "Medium",
  类型: type = "Emphasized",
  状态: state = "Enabled",
  children,
  className,
  ...props
}: ButtonProps) {
  const defaultLabel = getDefaultLabel({ size, type, state })
  const label = children ?? defaultLabel
  const loading = state === "Loading"
  const spinnerSize = size === "Medium" ? 24 : 16
  const actualDisabled = state === "Disabled" || loading
  const typographyClassName = getTypographyClass({ size, type })
  const textOnlyDisabled = type === "Text" && state === "Disabled"

  return (
    <button
      type="button"
      className={cn(
        "pixso-button",
        `pixso-button--${size.toLowerCase()}`,
        `pixso-button--type-${type}`,
        `pixso-button--state-${state}`,
        typographyClassName,
        textOnlyDisabled && "pixso-button--text-disabled",
        className
      )}
      aria-disabled={actualDisabled || undefined}
      disabled={actualDisabled}
      data-size={size}
      data-type={type}
      data-state={state}
      {...props}
    >
      <span className="pixso-button__content">
        {loading ? <LoadingGlyph size={spinnerSize} className="pixso-button__spinner" /> : null}
        <span className="pixso-button__label">{label}</span>
      </span>
    </button>
  )
}

function getDefaultLabel({
  size,
  type,
  state,
}: {
  size: ButtonSize
  type: ButtonType
  state: ButtonState
}) {
  if (state === "Loading") {
    return "Loading"
  }

  return (
    labelOverrides[`${size}-${type}-${state}`] ??
    (size === "Small" ? "BTN" : "BUTTON")
  )
}

function getTextTone({
  type,
}: {
  type: ButtonType
}) {
  if (type === "Selected" || type === "Unselected") {
    return "regular"
  }

  return "medium"
}

function getTypographyClass({
  size,
  type,
}: {
  size: ButtonSize
  type: ButtonType
}) {
  const textTone = getTextTone({ type })

  if (size === "Medium") {
    return textTone === "regular"
      ? "pixso-button--font-regular pixso-button--line-medium-regular"
      : "pixso-button--font-medium pixso-button--line-medium"
  }

  return textTone === "regular"
    ? "pixso-button--font-regular pixso-button--line-small"
    : "pixso-button--font-medium pixso-button--line-small"
}

function LoadingGlyph({
  size,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { size: number }) {
  const progress = useSpinnerProgress()
  const orbitRadius = 8.75
  const orbitStrokeWidth = size === 24 ? 2 : 1.3
  const headRadius = 2.25 * (size / 24)
  const orbit = {
    centerX: 12,
    centerY: 12,
    radiusX: 13.1,
    radiusY: 6.7,
    rotationDeg: -45,
  }
  const trailOpacities = [1, 0.72, 0.5, 0.34, 0.2, 0.1]
  const trailStep = 0.055
  const dots = trailOpacities.map((opacity, index) =>
    getOrbitDot({
      headRadius,
      index,
      opacity,
      orbit,
      progress,
      trailStep,
    })
  )
  const backDots = dots.filter((dot) => dot.depth <= 0)
  const frontDots = dots.filter((dot) => dot.depth > 0)

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {backDots.map((dot) => (
        <circle
          key={dot.key}
          cx={dot.x}
          cy={dot.y}
          r={dot.radius}
          fill="currentColor"
          opacity={dot.opacity}
        />
      ))}
      <circle cx="12" cy="12" r={orbitRadius} stroke="currentColor" strokeWidth={orbitStrokeWidth} />
      {frontDots.map((dot) => (
        <circle
          key={dot.key}
          cx={dot.x}
          cy={dot.y}
          r={dot.radius}
          fill="currentColor"
          opacity={dot.opacity}
        />
      ))}
    </svg>
  )
}

function useSpinnerProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const duration = mediaQuery.matches ? 1800 : 1150
    let frameId = 0
    const start = performance.now()

    const tick = (now: number) => {
      setProgress(((now - start) % duration) / duration)
      frameId = window.requestAnimationFrame(tick)
    }

    frameId = window.requestAnimationFrame(tick)

    return () => window.cancelAnimationFrame(frameId)
  }, [])

  return progress
}

function getOrbitDot({
  headRadius,
  index,
  opacity,
  orbit,
  progress,
  trailStep,
}: {
  headRadius: number
  index: number
  opacity: number
  orbit: {
    centerX: number
    centerY: number
    radiusX: number
    radiusY: number
    rotationDeg: number
  }
  progress: number
  trailStep: number
}) {
  const wrappedProgress = (progress - index * trailStep + 1) % 1
  const angle = wrappedProgress * Math.PI * 2
  const localX = orbit.radiusX * Math.cos(angle)
  const localY = orbit.radiusY * Math.sin(angle)
  const rotation = (orbit.rotationDeg * Math.PI) / 180
  const rotatedX = localX * Math.cos(rotation) - localY * Math.sin(rotation)
  const rotatedY = localX * Math.sin(rotation) + localY * Math.cos(rotation)
  const depth = Math.sin(angle)
  const scale = 0.68 + ((depth + 1) / 2) * 0.32
  const depthOpacity = depth > 0 ? 1 : 0.58

  return {
    depth,
    key: index,
    opacity: opacity * depthOpacity,
    radius: headRadius * scale,
    x: orbit.centerX + rotatedX,
    y: orbit.centerY + rotatedY,
  }
}

export { Button, buttonSizes, buttonTypes, buttonStates }
export type { ButtonProps, ButtonSize, ButtonType, ButtonState }
