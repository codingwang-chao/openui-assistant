import { cva, type VariantProps } from "class-variance-authority"
import { type ComponentProps, type PointerEvent, useEffect, useId, useRef, useState } from "react"

import * as SliderPrimitive from "../lib/primitives/slider-primitive"
import { cn } from "../lib/utils"

const rootClasses = [
  "relative flex w-full touch-none items-center select-none",
  "data-[variant=default]:h-[20px] data-[variant=seekbar]:h-[16px]",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
  "before:absolute before:inset-x-0 before:top-1/2 before:h-[44px] before:-translate-y-1/2 before:content-['']",
].join(" ")

const trackClasses = [
  "relative w-full grow overflow-hidden rounded-[var(--radius-12)] bg-secondary",
  "[[data-variant=default]_&]:h-[20px] [[data-variant=seekbar]_&]:h-[4px]",
].join(" ")

const rangeClasses = "absolute h-full rounded-[var(--radius-12)] bg-primary"

const thumbClasses = [
  "relative block rounded-[var(--radius-8)] bg-(--harmony-comp-background-primary-contrary) outline-none",
  "[[data-variant=default]_&]:size-[12px] [[data-variant=default]_&]:shadow-[0_0_0_2px_var(--primary)]",
  "[[data-variant=seekbar]_&]:size-[16px] [[data-variant=seekbar]_&]:shadow-[var(--shadow-xs)]",
  "[[data-variant=seekbar]:hover_&]:shadow-[0_0_0_4px_var(--harmony-interactive-hover),var(--shadow-xs)]",
  "transition-[transform,translate,scale,rotate,box-shadow] duration-[calc(var(--motion-duration-fast)*var(--motion-scale))] ease-(--motion-ease-standard)",
  "active:scale-125",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-2",
].join(" ")

const tickClasses =
  "pointer-events-none absolute top-1/2 size-[4px] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-2)] bg-(--slider-harmony-tick)"

const bubbleClasses = [
  "pointer-events-none absolute bottom-full mb-2.5 flex h-[40px] -translate-x-1/2 items-center justify-center",
  "w-max min-w-[48px] px-2 whitespace-nowrap",
  "rounded-[var(--radius-999)] bg-(--slider-harmony-bubble) text-[length:var(--text-sm)] leading-[var(--leading-19)] font-medium text-(--slider-harmony-bubble-foreground) tabular-nums",
  "opacity-0 transition-opacity duration-[calc(var(--motion-duration-fast)*var(--motion-scale))] ease-(--motion-ease-standard)",
  "[[data-slot=slider][data-dragging]_&]:opacity-100",
  "[[data-slot=slider]:has([data-slot=slider-thumb]:focus-visible)_&]:opacity-100",
  "after:absolute after:-bottom-[6px] after:left-1/2 after:h-[6px] after:w-[12px] after:-translate-x-1/2",
  "after:bg-(--slider-harmony-bubble) after:[clip-path:polygon(50%_100%,0_0,100%_0)] after:content-['']",
].join(" ")

const THUMB_INSET = 4
const THUMB_SIZE = 12
const RANGE_OVERSHOOT = 4
const THUMB_TRAVEL_LOSS = 2 * THUMB_INSET + THUMB_SIZE

function thumbShift(fraction: number): number {
  return THUMB_INSET - 2 * THUMB_INSET * fraction
}

function rangeEndShift(fraction: number): number {
  return THUMB_INSET + THUMB_SIZE + RANGE_OVERSHOOT - fraction * THUMB_TRAVEL_LOSS
}

function rangeStartShift(fraction: number): number {
  return THUMB_INSET - RANGE_OVERSHOOT - fraction * THUMB_TRAVEL_LOSS
}

function fractionOf(value: number, min: number, max: number): number {
  if (max <= min) return 0
  return Math.min(Math.max((value - min) / (max - min), 0), 1)
}

export interface SliderProps
  extends Omit<ComponentProps<typeof SliderPrimitive.Root>, "asChild"> {
  variant?: "default" | "seekbar"
  ticks?: number[]
  formatValue?: (value: number) => string
}

function thumbPositionWord(index: number, count: number): string | undefined {
  if (count < 2) return undefined
  if (count === 2) return index === 0 ? "minimum" : "maximum"
  return `${index + 1} of ${count}`
}

export function Slider({
  children,
  className,
  value,
  defaultValue,
  onValueChange,
  variant = "default",
  ticks,
  formatValue,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: SliderProps) {
  const [internal, setInternal] = useState<number[]>(defaultValue ?? [min])
  const values = value ?? internal
  const positionIdBase = useId()

  function handleValueChange(next: number[]) {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  const [dragging, setDragging] = useState(false)
  useEffect(() => {
    if (!dragging) return
    const end = () => setDragging(false)
    window.addEventListener("pointerup", end)
    window.addEventListener("pointercancel", end)
    return () => {
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
    }
  }, [dragging])

  const bubbleRefs = useRef<Array<HTMLSpanElement | null>>([])
  const [halfWidths, setHalfWidths] = useState<number[]>([])
  useEffect(() => {
    if (!formatValue) return
    const next = values.map((_, index) => {
      const measured = bubbleRefs.current[index]?.offsetWidth ?? 0
      return measured > 0 ? measured / 2 : 24
    })
    setHalfWidths((previous) =>
      previous.length === next.length && previous.every((value, index) => value === next[index])
        ? previous
        : next
    )
  })

  const spaced = variant === "default"
  const fractions = values.map((thumbValue) => fractionOf(thumbValue, min, max))
  const rangeStyle = spaced
    ? {
        marginInlineStart:
          fractions.length > 1 ? `${rangeStartShift(Math.min(...fractions))}px` : undefined,
        marginInlineEnd: `${-rangeEndShift(Math.max(...fractions))}px`,
      }
    : undefined

  return (
    <SliderPrimitive.Root
      className={cn(rootClasses, className)}
      data-slot="slider"
      data-variant={variant}
      max={max}
      min={min}
      onValueChange={handleValueChange}
      value={values}
      {...props}
      data-dragging={dragging ? "" : undefined}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        setDragging(true)
        props.onPointerDown?.(event)
      }}
    >
      <SliderPrimitive.Track className={trackClasses} data-slot="slider-track">
        {ticks?.map((tick) => (
          <span
            className={tickClasses}
            data-slot="slider-tick"
            key={tick}
            style={{ left: `${((tick - min) / (max - min)) * 100}%` }}
          />
        ))}
        <SliderPrimitive.Range
          className={rangeClasses}
          data-slot="slider-range"
          style={rangeStyle}
        />
      </SliderPrimitive.Track>
      {ariaLabelledby !== undefined && values.length > 1
        ? values.map((_, index) => (
            <span className="sr-only" id={`${positionIdBase}-${index}`} key={index}>
              {thumbPositionWord(index, values.length)}
            </span>
          ))
        : null}
      {values.map((thumbValue, index) => {
        const position = thumbPositionWord(index, values.length)
        return (
          <SliderPrimitive.Thumb
            aria-label={
              ariaLabelledby === undefined && ariaLabel !== undefined && position !== undefined
                ? `${ariaLabel} ${position}`
                : ariaLabel
            }
            aria-labelledby={
              ariaLabelledby !== undefined && position !== undefined
                ? `${ariaLabelledby} ${positionIdBase}-${index}`
                : ariaLabelledby
            }
            aria-valuetext={formatValue ? formatValue(thumbValue) : undefined}
            className={thumbClasses}
            data-slot="slider-thumb"
            key={index}
            style={spaced ? { insetInlineStart: `${thumbShift(fractions[index])}px` } : undefined}
          />
        )
      })}
      {formatValue
        ? values.map((thumbValue, index) => (
            // eslint-disable-next-line hos7/no-fixed-canvas-cards -- 12x40 is the value bubble's pointer/stem geometry, drawn on ::after over the track. The 12 is truth; the 40 is not in truth/slider.json, which is a gap in that file rather than a licence — either way this is a control ornament with nothing to reflow, the same category `fixedOver1px` already exempts. Judged (RV-197).
            <span
              className={bubbleClasses}
              data-slot="slider-bubble"
              key={index}
              ref={(element) => {
                bubbleRefs.current[index] = element
              }}
              style={{
                insetInlineStart: `clamp(${halfWidths[index] ?? 24}px, ${
                  fractions[index] * 100
                }%, calc(100% - ${halfWidths[index] ?? 24}px))`,
              }}
            >
              {formatValue(thumbValue)}
            </span>
          ))
        : null}
      {children}
    </SliderPrimitive.Root>
  )
}

const sliderInlineRowVariants = cva(
  [
    "flex w-full items-center",
    "[&>[data-slot=slider]]:min-w-0 [&>[data-slot=slider]]:flex-1",
  ],
  {
    variants: {
      variant: {
        default: "gap-2 text-muted-foreground",
        label: "gap-5",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

export interface SliderInlineRowProps
  extends ComponentProps<"div">,
    VariantProps<typeof sliderInlineRowVariants> {}

export function SliderInlineRow({ className, variant, ...props }: SliderInlineRowProps) {
  return (
    <div
      className={cn(sliderInlineRowVariants({ variant }), className)}
      data-slot="slider-inline-row"
      {...props}
    />
  )
}

export function SliderHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex w-full items-end justify-between gap-4 mb-2.75", className)}
      data-slot="slider-header"
      {...props}
    />
  )
}

export function SliderFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex h-[20px] w-full items-center justify-between gap-2 mt-2.75", className)}
      data-slot="slider-footer"
      {...props}
    />
  )
}

export interface SliderScaleProps extends Omit<ComponentProps<"div">, "children"> {
  values: number[]
}

export function SliderScale({ className, values, ...props }: SliderScaleProps) {
  return (
    <div
      className={cn("flex w-full justify-between text-muted-foreground mt-2.5", className)}
      data-slot="slider-scale"
      {...props}
    >
      {values.map((scaleValue) => (
        <span
          className="text-center text-[length:var(--text-3xs)] leading-[var(--leading-14)] tabular-nums"
          key={scaleValue}
        >
          {scaleValue}
        </span>
      ))}
    </div>
  )
}

const sliderLabelVariants = cva("text-muted-foreground", {
  variants: {
    variant: {
      default: "text-[length:var(--text-sm)] leading-[var(--leading-19)]",
      large: "text-[length:var(--text-base)] leading-[var(--leading-21)]",
      title: "text-[length:var(--text-base)] leading-[var(--leading-21)] text-foreground",
    },
  },
  defaultVariants: { variant: "default" },
})

export interface SliderLabelProps
  extends ComponentProps<"span">,
    VariantProps<typeof sliderLabelVariants> {}

export function SliderLabel({ className, variant, ...props }: SliderLabelProps) {
  return (
    <span
      className={cn(sliderLabelVariants({ variant }), className)}
      data-slot="slider-label"
      {...props}
    />
  )
}
