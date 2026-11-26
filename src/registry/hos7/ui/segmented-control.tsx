import { Children, createContext, useContext, useEffect, useId, useRef, useState } from "react"
import type { ComponentProps, ReactNode } from "react"
import { cva } from "class-variance-authority"
import { motion, useReducedMotion } from "framer-motion"

import { isDevelopment } from "../lib/dev"
import { MOTION, pressMotion } from "../lib/motion"
import { cn } from "../lib/utils"

type SegmentedMaterial = "ultra-thin" | "thin" | "regular" | "thick" | "ultra-thick"

interface SegmentedIndicator {
  layoutId: string
  animated: boolean
  transition: { type: "spring"; stiffness: number; damping: number }
}

interface SegmentedControlContextValue {
  name: string
  multiple: boolean
  material?: SegmentedMaterial
  selected: Set<string>
  disabled: boolean
  toggle: (value: string, checked: boolean) => void
  indicator: SegmentedIndicator | null
  labelPlacement: "bottom" | "end"
  indicatorStyle: "pill" | "underline"
}

const SegmentedControlContext = createContext<SegmentedControlContextValue | null>(null)

const trackVariants = cva("flex w-full items-stretch isolate", {
  variants: {
    geometry: {
      single: "gap-0 p-[2px] rounded-[var(--radius-20)] bg-tertiary",
      multiple: "gap-px p-0 rounded-[var(--radius-20)] bg-transparent",
      floating: "gap-0 p-1 rounded-[var(--radius-20)] bg-transparent overflow-visible!",
    },
    glass: {
      none: "",
      "ultra-thin": "hm-material-floating-ultra-thin",
      thin: "hm-material-floating-thin",
      regular: "hm-material-floating-regular",
      thick: "hm-material-floating-thick",
      "ultra-thick": "hm-material-floating-ultra-thick",
    },
  },
  defaultVariants: { geometry: "single", glass: "none" },
})

const itemVariants = cva(
  [
    "relative flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 select-none",
    "[font-family:HarmonyHeiTi] text-[length:var(--text-sm)] leading-[var(--leading-20)] font-medium",
    pressMotion,
    "has-[:disabled]:pointer-events-none has-[:disabled]:opacity-40",
    "hover:bg-[linear-gradient(var(--harmony-interactive-hover),var(--harmony-interactive-hover))]",
    "active:bg-[linear-gradient(var(--harmony-interactive-pressed),var(--harmony-interactive-pressed))]",
  ].join(" "),
  {
    variants: {
      geometry: {
        single: [
          "h-9 px-3 py-1 rounded-[var(--radius-18)]",
          "before:absolute before:inset-x-0 before:tap-extend-y-[4px] before:content-['']",
          "has-[:is(svg,[data-slot=icon])]:h-14",
          "has-[:is(svg,[data-slot=icon])]:before:tap-extend-y-[0px]",
        ].join(" "),
        multiple: [
          "h-10 px-3 py-2 rounded-none first:rounded-l-[var(--radius-20)] last:rounded-r-[var(--radius-20)]",
          "before:absolute before:inset-x-0 before:tap-extend-y-[2px] before:content-['']",
          "has-[:is(svg,[data-slot=icon])]:h-16",
          "has-[:is(svg,[data-slot=icon])]:before:tap-extend-y-[0px]",
        ].join(" "),
        floating: [
          "h-8 px-3 py-1 rounded-[var(--radius-18)]",
          "before:absolute before:inset-x-0 before:tap-extend-y-[8px] before:content-['']",
          "has-[:is(svg,[data-slot=icon])]:h-14",
          "has-[:is(svg,[data-slot=icon])]:before:tap-extend-y-[0px]",
        ].join(" "),
        "floating-multiple": [
          "h-8 px-3 py-1 rounded-none",
          "first:rounded-l-[var(--radius-18)] last:rounded-r-[var(--radius-18)]",
          "before:absolute before:inset-x-0 before:tap-extend-y-[8px] before:content-['']",
          "has-[:is(svg,[data-slot=icon])]:h-14",
          "has-[:is(svg,[data-slot=icon])]:before:tap-extend-y-[0px]",
        ].join(" "),
      },
      look: {
        single: "text-(--harmony-font-secondary) has-[:checked]:text-card-foreground",
        multiple:
          "bg-tertiary text-(--harmony-font-secondary) has-[:checked]:bg-primary has-[:checked]:text-primary-foreground",
        floating: "text-(--harmony-font-secondary) has-[:checked]:text-card-foreground",
        "floating-multiple": [
          "text-(--harmony-font-secondary)",
          "has-[:checked]:bg-primary has-[:checked]:text-primary-foreground",
          "has-[:checked]:shadow-[var(--shadow-hos7-ambient)]",
        ].join(" "),
      },
    },
    defaultVariants: { geometry: "single", look: "single" },
  }
)

const UNDERLINE_RULE =
  "absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-primary"

const underlineIndicatorVariants = cva(`pointer-events-none ${UNDERLINE_RULE}`)

const UNDERLINE_ITEM = "has-[:checked]:text-primary"

const UNDERLINE_MULTI_ITEM = [
  "has-[:checked]:bg-transparent has-[:checked]:text-primary has-[:checked]:shadow-none",
  "has-[:checked]:after:absolute has-[:checked]:after:inset-x-3 has-[:checked]:after:bottom-1",
  "has-[:checked]:after:h-0.5 has-[:checked]:after:rounded-full has-[:checked]:after:bg-primary",
  "has-[:checked]:after:content-['']",
].join(" ")

const indicatorVariants = cva("pointer-events-none absolute inset-0 rounded-[inherit]", {
  variants: {
    look: {
      single: "bg-card shadow-[var(--shadow-hos7-raised)]",
      floating: "bg-card shadow-[var(--shadow-hos7-ambient)]",
    },
  },
  defaultVariants: { look: "single" },
})

function useMotionScale(ref: { current: HTMLElement | null }): number {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const raw = getComputedStyle(element).getPropertyValue("--motion-scale").trim()
    const parsed = Number.parseFloat(raw)
    setScale(Number.isFinite(parsed) ? parsed : 1)
  })
  return scale
}

type SegmentedControlSingleProps = {
  type?: "single"
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

type SegmentedControlMultipleProps = {
  type: "multiple"
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export type SegmentedControlProps = Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue" | "children"
> & {
  name?: string
  disabled?: boolean
  material?: SegmentedMaterial
  labelPlacement?: "bottom" | "end"
  indicator?: "pill" | "underline"
  children?: ReactNode
} & (SegmentedControlSingleProps | SegmentedControlMultipleProps)

export function SegmentedControl({
  type,
  value,
  defaultValue,
  onValueChange,
  name,
  disabled = false,
  material,
  indicator = "pill",
  labelPlacement = "bottom",
  className,
  children,
  ...props
}: SegmentedControlProps) {
  const generatedName = useId()
  const layoutId = useId()
  const multiple = type === "multiple"
  const trackRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion() ?? false
  const motionScale = useMotionScale(trackRef)

  const [internal, setInternal] = useState<string[]>(() =>
    defaultValue == null ? [] : Array.isArray(defaultValue) ? defaultValue : [defaultValue]
  )
  const isControlled = value !== undefined
  const selectedArray = isControlled
    ? Array.isArray(value)
      ? value
      : value == null
        ? []
        : [value]
    : internal

  function toggle(itemValue: string, checked: boolean) {
    if (multiple) {
      const next = checked
        ? [...selectedArray.filter((v) => v !== itemValue), itemValue]
        : selectedArray.filter((v) => v !== itemValue)
      if (!isControlled) setInternal(next)
      ;(onValueChange as ((value: string[]) => void) | undefined)?.(next)
    } else {
      if (!isControlled) setInternal([itemValue])
      ;(onValueChange as ((value: string) => void) | undefined)?.(itemValue)
    }
  }

  const contextValue: SegmentedControlContextValue = {
    name: name ?? generatedName,
    multiple,
    material,
    selected: new Set(selectedArray),
    disabled,
    toggle,
    indicatorStyle: indicator,
    labelPlacement,
    indicator: multiple
      ? null
      : {
          layoutId,
          animated: !prefersReducedMotion && motionScale > 0,
          transition: {
            type: "spring",
            stiffness: MOTION.spring.row.stiffness / (motionScale * motionScale),
            damping: MOTION.spring.row.damping / motionScale,
          },
        },
  }

  const geometry = material ? "floating" : multiple ? "multiple" : "single"

  return (
    <SegmentedControlContext.Provider value={contextValue}>
      <div
        className={cn(trackVariants({ geometry, glass: material ?? "none" }), className)}
        data-indicator={indicator === "underline" ? "underline" : undefined}
        data-label-placement={labelPlacement === "end" ? "end" : undefined}
        data-slot="segmented-control"
        ref={trackRef}
        role={multiple ? "group" : "radiogroup"}
        {...props}
      >
        {children}
      </div>
    </SegmentedControlContext.Provider>
  )
}

export interface SegmentedControlItemProps
  extends Omit<ComponentProps<"label">, "onChange"> {
  value: string
  disabled?: boolean
}

function useLabelTruncation(ref: { current: HTMLSpanElement | null }, value: string): void {
  const wasTruncated = useRef(false)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const measure = () => {
      const truncated = node.scrollWidth > node.clientWidth
      if (truncated) node.setAttribute("data-truncated", "")
      else node.removeAttribute("data-truncated")
      if (truncated && !wasTruncated.current && isDevelopment()) {
        console.error(
          `[SegmentedControl] Item "${value}" truncates its label "${node.textContent ?? ""}". ` +
            "Every segment label must remain fully visible. Shorten the labels, use scrollable " +
            "Tabs when the choice switches panels, or use RadioGroup/Select for a form choice.",
        )
      }
      wasTruncated.current = truncated
    }
    measure()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  })
}

function splitItemChildren(children: ReactNode): { stacked: ReactNode[]; label: ReactNode } {
  const kids = Children.toArray(children)
  const isText = (child: ReactNode) => typeof child === "string" || typeof child === "number"
  if (!kids.some(isText)) return { stacked: [], label: children }
  return { stacked: kids.filter((child) => !isText(child)), label: kids.filter(isText) }
}

export function SegmentedControlItem({
  className,
  value,
  disabled,
  children,
  ...props
}: SegmentedControlItemProps) {
  const context = useContext(SegmentedControlContext)
  if (!context) {
    throw new Error(
      "SegmentedControlItem must render inside a SegmentedControl — the control owns " +
        "the shared name, the selection and whether the item is a radio or a checkbox."
    )
  }
  const geometry = context.material
    ? context.multiple
      ? "floating-multiple"
      : "floating"
    : context.multiple
      ? "multiple"
      : "single"
  const look = geometry
  const checked = context.selected.has(value)
  const indicator = context.indicator
  const { stacked, label } = splitItemChildren(children)
  const labelRef = useRef<HTMLSpanElement>(null)
  useLabelTruncation(labelRef, value)
  const indicatorClassName =
    context.indicatorStyle === "underline"
      ? underlineIndicatorVariants()
      : indicatorVariants({ look: look === "floating" ? "floating" : "single" })

  return (
    <label
      className={cn(
        itemVariants({ geometry, look }),
        context.labelPlacement === "end" && "flex-row gap-1",
        context.indicatorStyle === "underline" &&
          (context.multiple ? UNDERLINE_MULTI_ITEM : UNDERLINE_ITEM),
        className
      )}
      data-slot="segmented-control-item"
      {...props}
    >
      {indicator && checked ? (
        indicator.animated ? (
          // eslint-disable-next-line hos7/no-layout-animation -- CONVENTIONS §1.9: continuous position, interruptible, discretely triggered. framer projects this as a transform; no layout property is animated.
          <motion.span
            aria-hidden="true"
            className={indicatorClassName}
            data-slot="segmented-control-indicator"
            layoutId={indicator.layoutId}
            transition={indicator.transition}
          />
        ) : (
          <span
            aria-hidden="true"
            className={indicatorClassName}
            data-slot="segmented-control-indicator"
          />
        )
      ) : null}
      <input
        className="absolute inset-0 m-0 cursor-pointer appearance-none rounded-[inherit] bg-transparent outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-0"
        type={context.multiple ? "checkbox" : "radio"}
        name={context.name}
        value={value}
        checked={context.selected.has(value)}
        disabled={context.disabled || disabled}
        onChange={(event) => context.toggle(value, event.currentTarget.checked)}
      />
      {stacked.length > 0 ? (
        <span className="pointer-events-none relative flex shrink-0 flex-col items-center">
          {stacked}
        </span>
      ) : null}
      <span
        className="pointer-events-none relative max-w-full min-w-0 truncate"
        data-slot="segmented-control-label"
        ref={labelRef}
      >
        {label}
      </span>
    </label>
  )
}

export { trackVariants, itemVariants, indicatorVariants }
