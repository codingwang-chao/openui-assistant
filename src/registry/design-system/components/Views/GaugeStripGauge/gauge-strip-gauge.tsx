import type { CSSProperties, HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./gauge-strip-gauge.css"

// ── Enum constants ──

const gaugeStripGaugeTypes = [
  "Pure Color",
  "Multi Color",
  "Progress",
  "Double Progress",
  "Percentage",
] as const

const gaugeStripGaugeSizes = ["Small", "Medium", "Large"] as const

type GaugeStripGaugeType = (typeof gaugeStripGaugeTypes)[number]
type GaugeStripGaugeSize = (typeof gaugeStripGaugeSizes)[number]

// ── Props ──

interface GaugeStripGaugeProps extends HTMLAttributes<HTMLDivElement> {
  /** Pixso variant: 类型 */
  类型?: GaugeStripGaugeType
  /** Pixso variant: 尺寸 */
  尺寸?: GaugeStripGaugeSize
  /** Pixso variant: vertical (ON = vertical, OFF = horizontal) */
  vertical?: boolean
  /** Start value text (left/top) — Pixso visible_31_5 "index" */
  起始值?: string
  /** End value text (right/bottom) — Pixso visible_31_7 "Value" */
  结束值?: string
  /** Current/marker value text (Pure Color / Multi Color arrow position) */
  当前值?: string
  /** Fill percentage (0–100): controls fill width/height for Progress / Double Progress */
  进度?: number
  /** Secondary fill percentage for Double Progress second bar */
  第二进度?: number
  /** Label text (Percentage bottom row, right side) */
  标签?: string
  /** Value text (Percentage bottom row, left side) */
  值文本?: string
}

// ── Size config ──

interface SizeConfig {
  /** Component outer width (horizontal) */
  width: number
  /** Component outer height (horizontal) */
  height: number
  /** Track width for vertical, track thickness for horizontal */
  trackThickness: number
  /** Track length (the long dimension) */
  trackLength: number
  /** Font size for value texts */
  fontSize: number
  /** Font size for marker value */
  markerFontSize: number
  /** Font size for Percentage bottom row */
  bottomFontSize: number
  /** Gap between elements */
  gap: number
  /** Corner radius for track/fill */
  radius: number
  /** Arrow marker triangle width */
  arrowWidth: number
  /** Arrow marker triangle height */
  arrowHeight: number
  /** Arrow marker triangle stroke width (also creates rounded corners via strokeLinejoin) */
  arrowStrokeWidth: number
  /** Arrow marker overlap into track (px) */
  arrowOverlap: number
}

const SIZE_CONFIG: Record<GaugeStripGaugeSize, SizeConfig> = {
  Small: {
    width: 128,
    height: 20,
    trackThickness: 6,
    trackLength: 80,
    fontSize: 12,
    markerFontSize: 12,
    bottomFontSize: 10,
    gap: 8,
    radius: 6,
    arrowWidth: 10,
    arrowHeight: 6,
    arrowStrokeWidth: 1.5,
    arrowOverlap: 2,
  },
  Medium: {
    width: 170,
    height: 24,
    trackThickness: 8,
    trackLength: 118,
    fontSize: 14,
    markerFontSize: 14,
    bottomFontSize: 10,
    gap: 8,
    radius: 6,
    arrowWidth: 12,
    arrowHeight: 8,
    arrowStrokeWidth: 2.5,
    arrowOverlap: 3,
  },
  Large: {
    width: 214,
    height: 26,
    trackThickness: 10,
    trackLength: 158,
    fontSize: 16,
    markerFontSize: 14,
    bottomFontSize: 14,
    gap: 8,
    radius: 6,
    arrowWidth: 16,
    arrowHeight: 10,
    arrowStrokeWidth: 3.5,
    arrowOverlap: 4,
  },
}

// ── Vertical size overrides ──

const VERTICAL_CONFIG: Record<GaugeStripGaugeSize, { width: number; height: number; trackThickness: number; trackLength: number }> = {
  Small: { width: 36, height: 226, trackThickness: 6, trackLength: 178 },
  Medium: { width: 36, height: 226, trackThickness: 8, trackLength: 178 },
  Large: { width: 36, height: 226, trackThickness: 10, trackLength: 168 },
}

// ── Percentage height overrides ──

const PERCENTAGE_HEIGHT: Record<GaugeStripGaugeSize, number> = {
  Small: 24,
  Medium: 30,
  Large: 37,
}

// ── Color config ──

const PURE_COLOR_FILL = "rgba(232, 64, 38, 1)" // Red
const PROGRESS_BG = "rgba(70, 177, 227, 0.3)" // Light blue background
const PROGRESS_FILL = "rgba(70, 177, 227, 1)" // Blue fill

// Percentage segments: relative widths from DSL
const PERCENTAGE_SEGMENTS = [
  { widthRatio: 3.14 / 214, colorClass: "hm-strip-gauge__segment--1" },
  { widthRatio: 4.71 / 214, colorClass: "hm-strip-gauge__segment--2" },
  { widthRatio: 6.28 / 214, colorClass: "hm-strip-gauge__segment--3" },
  { widthRatio: 7.85 / 214, colorClass: "hm-strip-gauge__segment--4" },
  { widthRatio: 9.42 / 214, colorClass: "hm-strip-gauge__segment--5" },
  { widthRatio: 18.84 / 214, colorClass: "hm-strip-gauge__segment--6" },
  { widthRatio: 53.38 / 214, colorClass: "hm-strip-gauge__segment--7" },
]

// ── Default value map ──

const VARIANT_DEFAULTS: Record<
  GaugeStripGaugeType,
  Record<GaugeStripGaugeSize, { 起始值: string; 结束值: string; 当前值?: string; 进度: number; 标签?: string; 值文本?: string }>
> = {
  "Pure Color": {
    Small: { 起始值: "18", 结束值: "30", 当前值: "26", 进度: 100 },
    Medium: { 起始值: "18", 结束值: "30", 当前值: "26", 进度: 100 },
    Large: { 起始值: "18", 结束值: "30", 当前值: "26", 进度: 100 },
  },
  "Multi Color": {
    Small: { 起始值: "18", 结束值: "30", 当前值: "26", 进度: 100 },
    Medium: { 起始值: "18", 结束值: "30", 当前值: "26", 进度: 100 },
    Large: { 起始值: "18", 结束值: "30", 当前值: "26", 进度: 100 },
  },
  Progress: {
    Small: { 起始值: "18", 结束值: "30", 进度: 78 },
    Medium: { 起始值: "18", 结束值: "30", 进度: 78 },
    Large: { 起始值: "18", 结束值: "30", 进度: 82 },
  },
  "Double Progress": {
    Small: { 起始值: "18", 结束值: "30", 进度: 68 },
    Medium: { 起始值: "18", 结束值: "30", 进度: 68 },
    Large: { 起始值: "18", 结束值: "30", 进度: 68 },
  },
  Percentage: {
    Small: { 起始值: "", 结束值: "", 进度: 100, 标签: "Phone", 值文本: "123GB/500GB" },
    Medium: { 起始值: "", 结束值: "", 进度: 100, 标签: "Phone", 值文本: "123GB/500GB" },
    Large: { 起始值: "", 结束值: "", 进度: 100, 标签: "Phone222", 值文本: "123GB/500GB" },
  },
}

// ── Clamp helper ──

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

// ── ArrowMarker component ──

function ArrowMarker({
  vertical: isVertical,
  markerPercent,
  value,
  fontSize,
  arrowWidth,
  arrowHeight,
  arrowStrokeWidth,
  arrowOverlap,
}: {
  vertical: boolean
  markerPercent: number
  value: string
  fontSize: number
  arrowWidth: number
  arrowHeight: number
  arrowStrokeWidth: number
  arrowOverlap: number
}) {
  // Position as percentage along the track (left for horizontal, bottom for vertical)
  const posPercent = clamp(markerPercent, 0, 100)

  const markerStyle: CSSProperties = isVertical
    ? { bottom: `${posPercent}%` }
    : { left: `${posPercent}%` }

  // SVG triangle: white outer stroke (Light/background_primary) + dark fill
  // Two-layer approach: back layer = white stroke-only (extends outward),
  // front layer = dark fill-only (covers inner half of stroke, leaving outer border)
  const fillColor = "var(--harmony-font-primary, rgba(0,0,0,0.898))"
  const strokeColor = "var(--harmony-background-primary, rgba(255,255,255,1))"

  const halfW = arrowWidth / 2

  // Horizontal: points UP (arrow tip at top-center, base at bottom)
  const hPoints = `${halfW},0 0,${arrowHeight} ${arrowWidth},${arrowHeight}`
  // Vertical: points RIGHT (arrow tip at right-center, base at left)
  const vPoints = `${arrowHeight},${halfW} 0,0 0,${arrowWidth}`

  const points = isVertical ? vPoints : hPoints
  const svgW = isVertical ? arrowHeight : arrowWidth
  const svgH = isVertical ? arrowWidth : arrowHeight

  // Expand viewBox to accommodate outer stroke
  const pad = arrowStrokeWidth
  const vbW = svgW + pad * 2
  const vbH = svgH + pad * 2

  // Triangle overlaps track, text stays outside
  const svgOverlapStyle: CSSProperties = isVertical
    ? { flexShrink: 0, display: "block", marginRight: -arrowOverlap }
    : { flexShrink: 0, display: "block", marginTop: -arrowOverlap }

  return (
    <div className="hm-strip-gauge__marker" style={markerStyle}>
      {isVertical ? (
        <>
          <span
            className="hm-strip-gauge__marker-value"
            style={{ fontSize: `${fontSize}px` }}
          >
            {value}
          </span>
          <svg
            width={vbW}
            height={vbH}
            viewBox={`${-pad} ${-pad} ${vbW} ${vbH}`}
            style={svgOverlapStyle}
          >
            {/* Back layer: white stroke-only, extends outward */}
            <polygon
              points={points}
              fill="none"
              stroke={strokeColor}
              strokeWidth={arrowStrokeWidth * 2}
              strokeLinejoin="round"
            />
            {/* Front layer: dark fill, covers inner half of stroke */}
            <polygon
              points={points}
              fill={fillColor}
              stroke="none"
            />
          </svg>
        </>
      ) : (
        <>
          <svg
            width={vbW}
            height={vbH}
            viewBox={`${-pad} ${-pad} ${vbW} ${vbH}`}
            style={svgOverlapStyle}
          >
            {/* Back layer: white stroke-only, extends outward */}
            <polygon
              points={points}
              fill="none"
              stroke={strokeColor}
              strokeWidth={arrowStrokeWidth * 2}
              strokeLinejoin="round"
            />
            {/* Front layer: dark fill, covers inner half of stroke */}
            <polygon
              points={points}
              fill={fillColor}
              stroke="none"
            />
          </svg>
          <span
            className="hm-strip-gauge__marker-value"
            style={{ fontSize: `${fontSize}px` }}
          >
            {value}
          </span>
        </>
      )}
    </div>
  )
}

// ── Percentage segments renderer ──

function PercentageBar({
  vertical: isVertical,
  trackLength,
  trackThickness,
}: {
  vertical: boolean
  trackLength: number
  trackThickness: number
}) {
  // DSL reference width: Large component = 214px
  // Scale segment pixel widths proportionally to actual trackLength
  const REF_WIDTH = 214
  const scale = trackLength / REF_WIDTH

  // DSL absolute pixel widths for each segment (from Large variant) — red at left
  const segmentPx = [53.38, 18.84, 9.42, 7.85, 6.28, 4.71, 3.14]

  return (
    <div className="hm-strip-gauge__segments">
      {PERCENTAGE_SEGMENTS.map((seg, i) => {
        const sizePx = segmentPx[i] * scale
        const style: CSSProperties = isVertical
          ? { height: `${sizePx}px`, width: `${trackThickness}px` }
          : { width: `${sizePx}px`, height: `${trackThickness}px` }

        return (
          <div
            key={i}
            className={cn("hm-strip-gauge__segment", seg.colorClass)}
            style={style}
          />
        )
      })}
    </div>
  )
}

// ── Main component ──

function GaugeStripGauge({
  类型 = "Pure Color",
  尺寸 = "Large",
  vertical = false,
  起始值: startValue,
  结束值: endValue,
  当前值: currentValue,
  进度: progress,
  第二进度: secondProgress,
  标签: label,
  值文本: valueText,
  className,
  style,
  ...props
}: GaugeStripGaugeProps) {
  const config = SIZE_CONFIG[尺寸]
  const vConfig = VERTICAL_CONFIG[尺寸]
  const defaults = VARIANT_DEFAULTS[类型][尺寸]

  const isVertical = vertical
  const isPercentage = 类型 === "Percentage"
  const isPureColor = 类型 === "Pure Color"
  const isMultiColor = 类型 === "Multi Color"
  const isProgress = 类型 === "Progress"
  const isDoubleProgress = 类型 === "Double Progress"

  const showMarker = isPureColor || isMultiColor
  const showValues = !isPercentage

  const start = startValue ?? defaults.起始值
  const end = endValue ?? defaults.结束值
  const marker = currentValue ?? defaults.当前值 ?? ""
  const fillPercent = clamp(progress ?? defaults.进度, 0, 100)

  const trackBg =
    类型 === "Pure Color"
      ? PURE_COLOR_FILL
      : 类型 === "Multi Color"
        ? "transparent"
        : 类型 === "Progress"
          ? PROGRESS_BG
          : "var(--harmony-comp-background-secondary)"

  // Compute component dimensions
  let compWidth: number
  let compHeight: number

  if (isVertical) {
    compWidth = vConfig.width
    compHeight = vConfig.height
  } else if (isPercentage) {
    compWidth = config.width
    compHeight = PERCENTAGE_HEIGHT[尺寸]
  } else {
    compWidth = config.width
    compHeight = config.height
  }

  const trackThickness = isVertical ? vConfig.trackThickness : config.trackThickness
  // Percentage uses full component width for track (no value texts on sides)
  const trackLength = isPercentage
    ? compWidth
    : isVertical
      ? vConfig.trackLength
      : config.trackLength
  const fontSize = config.fontSize
  const gap = config.gap

  // Compute marker position as percentage along the track
  // Default: place it proportionally between start and end
  const startNum = parseFloat(start) || 0
  const endNum = parseFloat(end) || 1
  const markerNum = parseFloat(marker) || startNum
  const markerPercent = endNum !== startNum
    ? clamp(((markerNum - startNum) / (endNum - startNum)) * 100, 0, 100)
    : 50

  // Marker text extends outside track — reserve space to avoid overlapping adjacent elements
  const markerPad = showMarker ? config.markerFontSize + 4 : 0

  const rootStyle: CSSProperties = {
    width: isVertical ? undefined : `${compWidth}px`,
    minHeight: `${compHeight}px`,
    ...(markerPad && !isVertical ? { paddingBottom: `${markerPad}px` } : {}),
    ...(markerPad && isVertical ? { paddingLeft: `${markerPad}px` } : {}),
    "--hm-strip-gauge-gap": `${gap}px`,
    "--hm-strip-gauge-track-width": isVertical ? `${trackThickness}px` : undefined,
    "--hm-strip-gauge-track-radius": `${config.radius}px`,
    "--hm-strip-gauge-track-bg": trackBg,
    "--hm-strip-gauge-bottom-font-size": `${config.bottomFontSize}px`,
    ...style,
  } as CSSProperties

  // Track container style
  const trackStyle: CSSProperties = isVertical
    ? { width: `${trackThickness}px`, height: `${trackLength}px` }
    : { width: `${trackLength}px`, height: `${trackThickness}px` }

  return (
    <div
      className={cn(
        "hm-strip-gauge",
        isVertical ? "hm-strip-gauge--vertical" : "hm-strip-gauge--horizontal",
        isPercentage && "hm-strip-gauge--percentage",
        className,
      )}
      style={rootStyle}
      {...props}
    >
      {/* Percentage text row above track: label on left, value text on right */}
      {isPercentage && (
        <div className="hm-strip-gauge__bottom-row">
          <span className="hm-strip-gauge__bottom-label">
            {label ?? defaults.标签}
          </span>
          <span className="hm-strip-gauge__bottom-value">
            {valueText ?? defaults.值文本}
          </span>
        </div>
      )}

      {/* Start value */}
      {showValues && (
        <span
          className="hm-strip-gauge__value"
          style={{ fontSize: `${fontSize}px` }}
        >
          {start}
        </span>
      )}

      {/* Track wrapper: positions track + marker together */}
      <div className="hm-strip-gauge__track-wrapper">
        <div
          className={cn(
            "hm-strip-gauge__track",
            isMultiColor && "hm-strip-gauge__track--multi-color",
          )}
          style={trackStyle}
        >
          {/* Inner clip layer for rounded corners */}
          <div className="hm-strip-gauge__track-inner">
            {/* Fill bar */}
            {isPureColor && (
              <div
                className="hm-strip-gauge__fill hm-strip-gauge__fill--pure-color"
                style={{ backgroundColor: PURE_COLOR_FILL }}
              />
            )}

            {/* Multi Color: gradient is on the track itself, no inner fill needed */}

            {isProgress && (
              <div
                className="hm-strip-gauge__fill hm-strip-gauge__fill--progress"
                style={{
                  backgroundColor: PROGRESS_FILL,
                  ...(isVertical
                    ? { height: `${fillPercent}%`, width: "100%" }
                    : { width: `${fillPercent}%`, height: "100%" }),
                }}
              />
            )}

            {isDoubleProgress && (
              <div
                className="hm-strip-gauge__fill hm-strip-gauge__fill--double-progress hm-strip-gauge__fill--gradient-green-yellow"
                style={{
                  ...(isVertical
                    ? { height: `${fillPercent}%`, width: "100%" }
                    : { width: `${fillPercent}%`, height: "100%" }),
                }}
              />
            )}

            {isPercentage && (
              <PercentageBar
                vertical={isVertical}
                trackLength={trackLength}
                trackThickness={trackThickness}
              />
            )}
          </div>

          {/* Marker arrow — positioned within track, extends outside */}
          {showMarker && (
            <ArrowMarker
              vertical={isVertical}
              markerPercent={markerPercent}
              value={marker}
              fontSize={config.markerFontSize}
              arrowWidth={config.arrowWidth}
              arrowHeight={config.arrowHeight}
              arrowStrokeWidth={config.arrowStrokeWidth}
              arrowOverlap={config.arrowOverlap}
            />
          )}
        </div>
      </div>

      {/* End value */}
      {showValues && (
        <span
          className="hm-strip-gauge__value"
          style={{ fontSize: `${fontSize}px` }}
        >
          {end}
        </span>
      )}

    </div>
  )
}

export { GaugeStripGauge, gaugeStripGaugeTypes, gaugeStripGaugeSizes }
export type { GaugeStripGaugeProps, GaugeStripGaugeType, GaugeStripGaugeSize }
export default GaugeStripGauge
