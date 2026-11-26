import { cva, type VariantProps } from "class-variance-authority"
import { useRef, type ComponentProps } from "react"

import { isDevelopment } from "../lib/dev"
import { OVERLAY_COLLISION_PADDING } from "../lib/overlay"
import {
  OverlayModalContext,
  OverlaySurfaceScope,
  useOverlayContainer,
  useOverlayModal,
} from "../lib/overlay-root"
import * as SelectPrimitive from "../lib/primitives/select-primitive"
import { washMotion } from "../lib/motion"
import { capsuleSurface } from "../lib/surfaces"
import { cn } from "../lib/utils"
import { usePortalThemeStyle, type ThemeVars } from "../lib/theme-scope"
import { useFieldControl } from "./field"
import { Icon } from "./icon"
import { ScrollBar } from "./scroll-bar"

const selectTriggerVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center rounded-[var(--radius-20)] select-none",
    capsuleSurface,
    "data-[placeholder]:text-muted-foreground",
    "before:absolute before:content-[''] after:absolute after:content-['']",
  ].join(" "),
  {
    variants: {
      size: {
        default:
          "h-10 w-[95px] gap-[2px] py-2 pr-2 pl-4 text-[length:var(--text-base)] leading-[var(--leading-21)] before:inset-x-0 before:tap-extend-y-[4px]",
        sm: "h-7 w-[62px] gap-0 py-[2px] pr-0 pl-2 text-[length:var(--text-sm)] leading-[var(--leading-19)] before:inset-x-0 before:tap-extend-y-[10px]",
      },
      filled: {
        true: "",
        false: "bg-transparent",
      },
      material: {
        thin: "hm-material-floating-thin bg-transparent overflow-visible! before:inset-0!",
        regular: "hm-material-floating-regular bg-transparent overflow-visible! before:inset-0!",
        thick: "hm-material-floating-thick bg-transparent overflow-visible! before:inset-0!",
        "ultra-thick":
          "hm-material-floating-ultra-thick bg-transparent overflow-visible! before:inset-0! before:shadow-[var(--harmony-floating-ultra-thick-edge)] after:pointer-events-auto! after:shadow-none!",
      },
    },
    compoundVariants: [
      {
        material: ["thin", "regular", "thick"],
        size: "default",
        class: "after:inset-x-0 after:tap-extend-y-[4px]",
      },
      {
        material: ["thin", "regular", "thick"],
        size: "sm",
        class: "after:inset-x-0 after:tap-extend-y-[10px]",
      },
      { material: "ultra-thick", size: "default", class: "after:inset-x-0! after:tap-extend-y-[4px]!" },
      { material: "ultra-thick", size: "sm", class: "after:inset-x-0! after:tap-extend-y-[10px]!" },
    ],
    defaultVariants: {
      size: "default",
      filled: false,
    },
  }
)

export function Select({ ...props }: ComponentProps<typeof SelectPrimitive.Root>) {
  return (
    <OverlayModalContext.Provider value>
      <SelectPrimitive.Root {...props} />
    </OverlayModalContext.Provider>
  )
}

export interface SelectTriggerProps
  extends ComponentProps<typeof SelectPrimitive.Trigger>,
    VariantProps<typeof selectTriggerVariants> {}

export function SelectTrigger({
  children,
  className,
  filled,
  material,
  size,
  ...props
}: SelectTriggerProps) {
  const control = useFieldControl()

  if (
    isDevelopment() &&
    control === null &&
    props["aria-label"] === undefined &&
    props["aria-labelledby"] === undefined
  ) {
    console.error(
      "[Select] SelectTrigger renders outside a Field and has no aria-label, so it has " +
        "no accessible name — its role is combobox, and a combobox's own content is the " +
        "selected value, not a name. Wrap it in a <Field> with a <FieldLabel>, or give " +
        "the trigger an aria-label when the label is elsewhere on screen.",
    )
  }

  return (
    <SelectPrimitive.Trigger
      className={cn(selectTriggerVariants({ filled, material, size }), className)}
      data-slot="select-trigger"
      {...control}
      {...props}
    >
      {children}
      <Icon
        data-icon="inline-end"
        name="arrowtriangle_down_fill"
        style={{ fontSize: "15px" }}
      />
    </SelectPrimitive.Trigger>
  )
}

export function SelectValue({ children, className, ...props }: ComponentProps<typeof SelectPrimitive.Value>) {
  return (
    <span className={cn("min-w-0 flex-1 truncate", className)} data-slot="select-value">
      <SelectPrimitive.Value {...props}>{children}</SelectPrimitive.Value>
    </span>
  )
}

const selectContentVariants = cva(
  [
    "relative z-[var(--z-popover,600)] flex max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] flex-col rounded-[var(--radius-12)] p-(--inset-menu-fill) text-popover-foreground",
    "origin-(--radix-select-content-transform-origin)",
    "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
    "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
  ].join(" "),
  {
    variants: {
      material: {
        thin: "hm-material-floating-thin",
        regular: "hm-material-floating-regular",
        thick: "hm-material-floating-thick",
        "ultra-thick": "hm-material-floating-ultra-thick",
      },
    },
    defaultVariants: {
      material: "thick",
    },
  }
)

export interface SelectContentProps
  extends ComponentProps<typeof SelectPrimitive.Content>,
    VariantProps<typeof selectContentVariants> {
  container?: HTMLElement | null
  themeVars?: ThemeVars}

export function SelectContent({
  children,
  className,
  collisionPadding = OVERLAY_COLLISION_PADDING,
  container,
  material,
  position = "popper",
  sideOffset = 4,
  style,
  themeVars,
  ...props
}: SelectContentProps) {
  const portalContainer = useOverlayContainer(container)
  const modal = useOverlayModal(true)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  return (
    <SelectPrimitive.Portal container={portalContainer}>
      <SelectPrimitive.Content
        className={cn(selectContentVariants({ material }), className)}
        collisionPadding={collisionPadding}
        data-slot="select-content"
        style={usePortalThemeStyle(themeVars, style)}
        position={position}
        sideOffset={sideOffset}
        {...props}
      >
        <OverlaySurfaceScope
          container={portalContainer}
          contentSelector='[data-slot="select-content"]'
          modal={modal}
        />
        <SelectPrimitive.Viewport className="min-h-0" data-slot="select-viewport" ref={viewportRef}>
          {children}
          <ScrollBar containerRef={viewportRef} />
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export function SelectGroup({ className, ...props }: ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group className={cn(className)} data-slot="select-group" {...props} />
}

export function SelectLabel({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      className={cn("px-(--inset-menu-row) py-1.5 text-[length:var(--text-sm)] leading-[var(--leading-19)] text-muted-foreground", className)}
      data-slot="select-label"
      {...props}
    />
  )
}

export function SelectItem({ children, className, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      className={cn(
        "relative flex h-11 w-full cursor-pointer items-center rounded-[var(--radius-8)] pr-8 pl-(--inset-menu-row) text-[length:var(--text-base)] leading-[var(--leading-21)] outline-none select-none",
        "before:absolute before:content-[''] before:inset-x-0 before:tap-extend-y-[0px]",
        "data-[highlighted]:bg-(--harmony-interactive-hover)",
        washMotion,
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className
      )}
      data-slot="select-item"
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2 flex items-center">
        <Icon name="checkmark" size={20} />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

export function SelectSeparator({ className, ...props }: ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      className={cn("mx-(--inset-menu-row) my-1 h-[0.5px] bg-border", className)}
      data-slot="select-separator"
      {...props}
    />
  )
}

export { selectTriggerVariants }
