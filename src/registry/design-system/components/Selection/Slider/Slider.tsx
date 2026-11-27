import {
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import {
  type SliderState,
  type SliderSeekbarState,
  type SliderTrackStyle,
  type SliderType,
} from "./slider.constants"

import "./slider.css"

interface SliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  类型?: SliderType
  状态?: SliderState
  /** Layout mode: fixed keeps Pixso 360px canvas, contained adapts to parent width. */
  layout?: "fixed" | "contained"
  /** 中文别名：固定=Pixso 画板宽度，自适应=父容器宽度 */
  宽度?: "固定" | "自适应"
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  onChange?: (value: number) => void
  title?: string
  progressValue?: string
  leftLabel?: string
  rightLabel?: string
  smallLabel?: string
  bigLabel?: string
  icons?: [ReactNode, ReactNode]
}

interface SliderSeekbarProps extends Omit<SliderProps, "类型" | "状态"> {
  状态?: SliderSeekbarState
}

interface SliderRootProps extends SliderProps {
  trackStyle: SliderTrackStyle
}

const DEFAULT_PROGRESS = 42
const TRACK_WIDTHS: Record<SliderType, number> = {
  Basic: 336,
  Scale: 336,
  Icon: 224,
  "Value with text change": 250,
  Value: 336,
  "Icon with title": 272,
  Bubble: 336,
  Title: 312,
  Textview: 312,
}

const SLIDER_SEEKBAR_STATE_MAP: Record<
  SliderSeekbarState,
  { 类型: SliderType; 状态: SliderState }
> = {
  enabled: { 类型: "Basic", 状态: "Enabled" },
  hover: { 类型: "Basic", 状态: "Hover" },
  focus: { 类型: "Basic", 状态: "Focus" },
  Scale: { 类型: "Scale", 状态: "Enabled" },
  icon: { 类型: "Icon", 状态: "Enabled" },
  Value: { 类型: "Value", 状态: "Enabled" },
  Bubble: { 类型: "Bubble", 状态: "Enabled" },
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function Slider({
  ...props
}: SliderProps) {
  return <SliderRoot {...props} trackStyle="Thick" />
}

function SliderSeekbar({
  状态 = "enabled",
  ...props
}: SliderSeekbarProps) {
  const resolved = SLIDER_SEEKBAR_STATE_MAP[状态]

  return (
    <SliderRoot
      {...props}
      类型={resolved.类型}
      状态={resolved.状态}
      trackStyle="Thin"
    />
  )
}

function SliderRoot({
  类型 = "Basic",
  状态 = "Enabled",
  layout = "fixed",
  宽度,
  trackStyle,
  value: controlledValue,
  defaultValue = DEFAULT_PROGRESS,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  onChange,
  title = "Title",
  progressValue = "Progress value",
  leftLabel = "A",
  rightLabel = "A",
  smallLabel = "Small",
  bigLabel = "Big",
  icons,
  className,
  ...props
}: SliderRootProps) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const value = clamp(isControlled ? controlledValue : internalValue, min, max)

  const handleChange = useCallback(
    (next: number) => {
      const clamped = clamp(next, min, max)
      if (!isControlled) setInternalValue(clamped)
      onChange?.(clamped)
    },
    [isControlled, onChange, min, max],
  )

  const decorativeIcons: [ReactNode, ReactNode] = icons ?? [
    <HMSymbolIcon
      className="hm-slider__icon-svg"
      name="sun_min"
      size={24}
    />,
    <HMSymbolIcon
      className="hm-slider__icon-svg"
      name="sun_max"
      size={24}
    />,
  ]

  const pct = Math.round(((value - min) / (max - min)) * 100)
  const isContained = layout === "contained" || 宽度 === "自适应"

  return (
    <div
      className={cn(
        "hm-slider",
        `hm-slider--${toVariantClassName(类型)}`,
        `hm-slider--track-${trackStyle.toLowerCase()}`,
        isContained && "hm-slider--contained",
        disabled && "hm-slider--disabled",
        className,
      )}
      data-layout={isContained ? "contained" : "fixed"}
      {...props}
    >
      {类型 === "Basic" && (
        <SliderRail
          trackWidth={TRACK_WIDTHS.Basic}
          trackStyle={trackStyle}
          value={value}
          pct={pct}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          状态={状态}
          onChange={handleChange}
          fullWidth={isContained}
        />
      )}

      {类型 === "Scale" && (
        <div className="hm-slider__scale">
          <SliderRail
            trackWidth={TRACK_WIDTHS.Scale}
            trackStyle={trackStyle}
            value={value}
            pct={pct}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            状态={状态}
            onChange={handleChange}
            fullWidth={isContained}
          />
          <div aria-hidden="true" className="hm-slider__ticks">
            {Array.from({ length: 8 }).map((_, index) => (
              <span key={index} className="hm-slider__tick-dot" />
            ))}
          </div>
        </div>
      )}

      {类型 === "Icon" && (
        <div className="hm-slider__inline-row hm-slider__inline-row--icon">
          <span className="hm-slider__icon-slot">{decorativeIcons[0]}</span>
          <SliderRail
            trackWidth={TRACK_WIDTHS.Icon}
            trackStyle={trackStyle}
            value={value}
            pct={pct}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            状态={状态}
            onChange={handleChange}
            fullWidth={isContained || trackStyle === "Thin"}
          />
          <span className="hm-slider__icon-slot">{decorativeIcons[1]}</span>
        </div>
      )}

      {类型 === "Value with text change" && (
        <div className="hm-slider__inline-row hm-slider__inline-row--value-text">
          <span className="hm-slider__edge-label">{leftLabel}</span>
          <SliderRail
            trackWidth={TRACK_WIDTHS["Value with text change"]}
            trackStyle={trackStyle}
            value={value}
            pct={pct}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            状态={状态}
            onChange={handleChange}
            fullWidth={isContained}
          />
          <span className="hm-slider__edge-label hm-slider__edge-label--right">
            {rightLabel}
          </span>
        </div>
      )}

      {类型 === "Value" && (
        <>
          <SliderRail
            trackWidth={TRACK_WIDTHS.Value}
            trackStyle={trackStyle}
            value={value}
            pct={pct}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            状态={状态}
            onChange={handleChange}
            fullWidth={isContained}
          />
          <div className="hm-slider__number-scale">
            {[0, 20, 40, 60, 80, 100].map((item) => (
              <span key={item} className="hm-slider__number-label">
                {item}
              </span>
            ))}
          </div>
        </>
      )}

      {类型 === "Icon with title" && (
        <>
          <div className="hm-slider__title-row hm-slider__title-row--icon-title">
            <span className="hm-slider__icon-slot">{decorativeIcons[0]}</span>
            <span className="hm-slider__title">{title}</span>
          </div>
          <div className="hm-slider__icon-title-rail-shell">
            <SliderRail
              trackWidth={TRACK_WIDTHS["Icon with title"]}
              trackStyle={trackStyle}
              value={value}
              pct={pct}
              min={min}
              max={max}
              step={step}
              disabled={disabled}
              状态={状态}
              onChange={handleChange}
              fullWidth={isContained}
            />
          </div>
        </>
      )}

      {类型 === "Bubble" && (
        <div className="hm-slider__bubble-layout">
          <div
            className="hm-slider__bubble"
            style={{ ["--slider-progress" as string]: `${pct}%` }}
          >
            <span className="hm-slider__bubble-text">
              {`${pct}%`}
            </span>
          </div>
          <SliderRail
            trackWidth={TRACK_WIDTHS.Bubble}
            trackStyle={trackStyle}
            value={value}
            pct={pct}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            状态={状态}
            onChange={handleChange}
            fullWidth={isContained}
          />
        </div>
      )}

      {类型 === "Title" && (
        <>
          <div className="hm-slider__title-row hm-slider__title-row--summary">
            <span className="hm-slider__title">{title}</span>
            <span className="hm-slider__progress-label">{progressValue}</span>
          </div>
          <SliderRail
            trackWidth={TRACK_WIDTHS.Title}
            trackStyle={trackStyle}
            value={value}
            pct={pct}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            状态={状态}
            onChange={handleChange}
            fullWidth={isContained}
          />
        </>
      )}

      {类型 === "Textview" && (
        <>
          <SliderRail
            trackWidth={TRACK_WIDTHS.Textview}
            trackStyle={trackStyle}
            value={value}
            pct={pct}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            状态={状态}
            onChange={handleChange}
            fullWidth={isContained}
          />
          <div className="hm-slider__textview-row">
            <span className="hm-slider__endpoint-label">{smallLabel}</span>
            <span className="hm-slider__endpoint-label">{bigLabel}</span>
          </div>
        </>
      )}
    </div>
  )
}

/* ── SliderRail ── */

function SliderRail({
  trackWidth,
  trackStyle,
  value,
  pct,
  min,
  max,
  step,
  disabled,
  状态,
  onChange,
  fullWidth = false,
}: {
  trackWidth: number
  trackStyle: SliderTrackStyle
  value: number
  pct: number
  min: number
  max: number
  step: number
  disabled: boolean
  状态: SliderState
  onChange: (value: number) => void
  fullWidth?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const effectiveState =
    状态 === "Enabled"
      ? isFocused
        ? "Focus"
        : isHovered || isDragging
          ? "Hover"
          : "Enabled"
      : 状态

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect()
      if (!rect) return
      const ratio = (clientX - rect.left) / rect.width
      const raw = min + ratio * (max - min)
      const stepped = Math.round(raw / step) * step
      onChange(clamp(stepped, min, max))
    },
    [onChange, min, max, step],
  )

  useEffect(() => {
    if (!isDragging || disabled) return

    const handlePointerMove = (event: MouseEvent) => updateFromClientX(event.clientX)
    const handleTouchMove = (event: TouchEvent) =>
      updateFromClientX(event.touches[0]?.clientX ?? 0)
    const handleRelease = () => setIsDragging(false)

    window.addEventListener("mousemove", handlePointerMove)
    window.addEventListener("mouseup", handleRelease)
    window.addEventListener("touchmove", handleTouchMove, { passive: true })
    window.addEventListener("touchend", handleRelease)

    return () => {
      window.removeEventListener("mousemove", handlePointerMove)
      window.removeEventListener("mouseup", handleRelease)
      window.removeEventListener("touchmove", handleTouchMove)
      window.removeEventListener("touchend", handleRelease)
    }
  }, [isDragging, disabled, updateFromClientX])

  const widthStyle = fullWidth
    ? undefined
    : { ["--slider-track-width" as string]: `${trackWidth}px` }

  return (
    <div
      className={cn("hm-slider__rail-shell", fullWidth && "hm-slider__rail-shell--full")}
      style={widthStyle}
    >
      <div
        className={cn(
          "hm-slider__track",
          `hm-slider__track--${effectiveState.toLowerCase()}`,
        )}
        ref={trackRef}
        style={{ ["--slider-progress" as string]: `${pct}%` }}
      >
        <input
          aria-label="slider"
          className="hm-slider__range"
          disabled={disabled}
          max={max}
          min={min}
          onBlur={() => setIsFocused(false)}
          onChange={(event) => onChange(Number(event.target.value))}
          onFocus={() => setIsFocused(true)}
          onMouseDown={(event) => {
            if (disabled) return
            setIsDragging(true)
            updateFromClientX(event.clientX)
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={(event) => {
            if (disabled) return
            setIsDragging(true)
            updateFromClientX(event.touches[0]?.clientX ?? 0)
          }}
          ref={inputRef}
          step={step}
          type="range"
          value={value}
        />
        {/* Thin track: separate div elements for fill/thumb */}
        {trackStyle === "Thin" && (
          <>
            <div className="hm-slider__track-fill" />
            <div className="hm-slider__thumb-outer" />
            <div className="hm-slider__thumb" />
          </>
        )}
        {/* Thick track: visual handled by CSS ::before/::after pseudo-elements */}
        {effectiveState === "Focus" && <span className="hm-slider__focus-ring" />}
      </div>
    </div>
  )
}

function toVariantClassName(type: SliderType) {
  return type.replace(/\s+/g, "-").toLowerCase()
}

export { Slider, SliderSeekbar }
export type { SliderProps, SliderSeekbarProps }
