import { useEffect, useState } from "react"
import type { ButtonHTMLAttributes, SVGProps } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./button-2in1.css"

const button2in1Sizes = ["Medium", "Small"] as const
const button2in1Types = ["Emphasized", "Normal", "Warning", "Text"] as const
const button2in1States = ["Enabled", "Hover", "Pressed", "Focus", "Loading", "Disable"] as const

type Button2in1Size = (typeof button2in1Sizes)[number]
type Button2in1Type = (typeof button2in1Types)[number]
type Button2in1State = (typeof button2in1States)[number]

const button2in1SupportedTypes = {
  Medium: ["Emphasized", "Normal", "Warning", "Text"],
  Small: ["Emphasized", "Normal"],
} as const satisfies Record<Button2in1Size, readonly Button2in1Type[]>

interface Button2in1Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "disabled" | "type"> {
  尺寸?: Button2in1Size
  类型?: Button2in1Type
  状态?: Button2in1State
}

function Button2in1({
  尺寸: rawSize = "Medium",
  类型: rawType = "Emphasized",
  状态: state = "Enabled",
  className,
  ...props
}: Button2in1Props) {
  const size = rawSize
  const type = resolveButtonType(rawSize, rawType)
  const loading = state === "Loading"
  const actualDisabled = state === "Disable" || loading
  const spinnerSize = size === "Medium" ? 24 : 20
  const label = getDefaultLabel({ size, type, state })
  const textOnlyDisabled = type === "Text" && state === "Disable"

  return (
    <button
      type="button"
      className={cn(
        "hm-button-2in1",
        `hm-button-2in1--${size.toLowerCase()}`,
        `hm-button-2in1--type-${type.toLowerCase()}`,
        `hm-button-2in1--state-${state.toLowerCase()}`,
        textOnlyDisabled && "hm-button-2in1--text-disabled",
        className
      )}
      aria-disabled={actualDisabled || undefined}
      disabled={actualDisabled}
      data-size={size}
      data-type={type}
      data-state={state}
      {...props}
    >
      <span className="hm-button-2in1__content">
        {loading ? <LoadingGlyph size={spinnerSize} className="hm-button-2in1__spinner" /> : null}
        <span className="hm-button-2in1__label">{label}</span>
      </span>
    </button>
  )
}

function resolveButtonType(size: Button2in1Size, type: Button2in1Type) {
  if (size === "Small" && type !== "Emphasized" && type !== "Normal") {
    return "Normal"
  }

  return type
}

function getDefaultLabel({
  size,
  type,
  state,
}: {
  size: Button2in1Size
  type: Button2in1Type
  state: Button2in1State
}) {
  if (size === "Small") {
    return "小按钮"
  }

  if (state === "Loading" && (type === "Emphasized" || type === "Text")) {
    return "正在加载"
  }

  switch (type) {
    case "Emphasized":
      return "强调按钮"
    case "Normal":
      return "普通按钮"
    case "Warning":
      return "警告按钮"
    case "Text":
      return "文本按钮"
  }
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

export { Button2in1, button2in1Sizes, button2in1States, button2in1SupportedTypes, button2in1Types }
export type { Button2in1Props, Button2in1Size, Button2in1State, Button2in1Type }
