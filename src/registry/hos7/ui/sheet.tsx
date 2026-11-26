import { cva } from "class-variance-authority"
import type { ComponentProps, ReactElement, ReactNode, RefObject } from "react"
import { Children, createContext, isValidElement, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"

import { isDevelopment } from "../lib/dev"
import { Drawer } from "../lib/primitives/drawer-primitive"
import { cn } from "../lib/utils"
import { OverlaySurfaceScope, useOverlayContainer } from "../lib/overlay-root"
import { usePortalThemeStyle, type ThemeVars } from "../lib/theme-scope"
import { Icon } from "./icon"

type SheetMaterial = "regular" | "thick" | "ultra-thick"

export type SheetDetent = "content" | "medium" | "large" | number

const DETENT_FRACTION = { medium: 0.5, large: 1 } as const

function detentToSnapPoint(detent: SheetDetent, contentHeight: number): number | string {
  if (detent === "content") {
    return contentHeight > 0 ? `${Math.round(contentHeight)}px` : DETENT_FRACTION.medium
  }
  if (detent === "medium") return DETENT_FRACTION.medium
  if (detent === "large") return DETENT_FRACTION.large
  return detent
}

function detentsToSnapPoints(detents: SheetDetent[], contentHeight: number): (number | string)[] | undefined {
  if (detents.every((detent) => detent === "content")) return undefined
  return detents.map((detent) => detentToSnapPoint(detent, contentHeight))
}

const sheetPanelVariants = cva("", {
  variants: {
    material: {
      regular: "hm-material-floating-regular",
      thick: "hm-material-floating-thick",
      "ultra-thick": "hm-material-floating-ultra-thick",
    },
  },
  defaultVariants: {
    material: "ultra-thick",
  },
})

const SCROLL_DIRECT_CHILD =
  "[&>:not([data-slot=sheet-header]):not([data-slot=sheet-footer]):not([data-slot=sheet-handle]):not([data-slot=sheet-form])]"

const SCROLL_REGION_CLASSES = [
  `${SCROLL_DIRECT_CHILD}:min-h-0`,
  `${SCROLL_DIRECT_CHILD}:flex-1`,
  `${SCROLL_DIRECT_CHILD}:overflow-y-auto`,
  `${SCROLL_DIRECT_CHILD}:overflow-x-hidden`,
  `${SCROLL_DIRECT_CHILD}:overscroll-contain`,
  `${SCROLL_DIRECT_CHILD}:touch-pan-y`,
].join(" ")

interface SheetContextValue {
  open: boolean
  modal: boolean
  dismissible: boolean
  material: SheetMaterial
  detents: SheetDetent[]
  detent: SheetDetent
  setDetent: (detent: SheetDetent) => void
  isWide: boolean
  stableHeight: boolean
  lockedHeight: number | null
  requestClose: () => void
  triggerRef: RefObject<HTMLElement | null>
  reportContentHeight: (height: number) => void
}

const SheetContext = createContext<SheetContextValue | null>(null)

function useSheetContext(part: string): SheetContextValue {
  const context = useContext(SheetContext)
  if (!context) throw new Error(`${part} must be used inside <Sheet>`)
  return context
}

function useWideForm(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window.matchMedia !== "function") return () => {}
      const query = window.matchMedia("(min-width: 600px)")
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => (typeof window.matchMedia === "function" ? window.matchMedia("(min-width: 600px)").matches : false),
    () => false,
  )
}

function findScaleTarget(trigger: HTMLElement | null): HTMLElement | null {
  const owned = trigger?.closest('[data-slot="app-shell-content"]')
  if (owned instanceof HTMLElement) return owned
  const all = document.querySelectorAll('[data-slot="app-shell-content"]')
  return all.length === 1 && all[0] instanceof HTMLElement ? all[0] : null
}

const scaleHolds = new WeakMap<
  HTMLElement,
  { count: number; previous: { transform: string; transition: string; transformOrigin: string } }
>()

function acquireScale(target: HTMLElement): void {
  const held = scaleHolds.get(target)
  if (held) {
    held.count += 1
    return
  }
  scaleHolds.set(target, {
    count: 1,
    previous: {
      transform: target.style.transform,
      transition: target.style.transition,
      transformOrigin: target.style.transformOrigin,
    },
  })
  target.style.transition =
    "transform calc(var(--motion-duration-normal) * var(--motion-scale)) var(--motion-ease-standard)"
  target.style.transformOrigin = "50% 0%"
  target.style.transform = "scale(0.94)"
}

function releaseScale(target: HTMLElement): void {
  const held = scaleHolds.get(target)
  if (!held) return
  held.count -= 1
  if (held.count > 0) return
  scaleHolds.delete(target)
  target.style.transform = held.previous.transform

  const settle = () => {
    if (scaleHolds.has(target)) return
    target.style.transition = held.previous.transition
    target.style.transformOrigin = held.previous.transformOrigin
  }

  const duration = transitionMs(target)
  if (duration <= 0) {
    settle()
    return
  }
  let timer = 0
  const finish = (event?: TransitionEvent) => {
    if (event && (event.target !== target || event.propertyName !== "transform")) return
    target.removeEventListener("transitionend", finish)
    window.clearTimeout(timer)
    settle()
  }
  target.addEventListener("transitionend", finish)
  timer = window.setTimeout(finish, duration)
}

function cssTimeMs(value: string): number {
  const number = Number.parseFloat(value)
  if (!Number.isFinite(number)) return 0
  return value.trim().endsWith("ms") ? number : number * 1000
}

function snapOffsetVar(element: HTMLElement): string {
  return element.style.getPropertyValue("--drawer-snap-point-offset")
}

function naturalContentHeight(panel: HTMLElement): number {
  const styles = window.getComputedStyle(panel)
  const paddingBottom = Number.parseFloat(styles.paddingBottom) || 0
  const maxHeight = Number.parseFloat(styles.maxHeight)
  const clamped = Number.isFinite(maxHeight) && panel.offsetHeight >= maxHeight - 1
  if (!clamped) return panel.scrollHeight - paddingBottom
  const paddingTop = Number.parseFloat(styles.paddingTop) || 0
  let total = paddingTop
  for (const child of Array.from(panel.children)) {
    if (!(child instanceof HTMLElement)) continue
    const childStyles = window.getComputedStyle(child)
    if (childStyles.position === "absolute" || childStyles.position === "fixed") continue
    total += child.scrollHeight > child.clientHeight + 1 ? child.scrollHeight : child.offsetHeight
  }
  return total
}

function useAnimatedHeight(element: HTMLElement | null, detent: SheetDetent, frozen = false): void {
  useEffect(() => {
    if (!element) return
    if (frozen) return
    if (typeof ResizeObserver !== "function" || typeof element.animate !== "function") return

    let previous = element.getBoundingClientRect().height
    let previousOffset = snapOffsetVar(element)
    let running: Animation | null = null

    const observer = new ResizeObserver(() => {
      if (running?.playState === "running") return
      const offset = snapOffsetVar(element)
      const snapMoved = offset !== previousOffset
      previousOffset = offset
      const next = element.getBoundingClientRect().height
      const from = previous
      previous = next
      if (from === 0 || next === 0 || from === next) return
      if (element.hasAttribute("data-swiping")) return
      if (element.hasAttribute("data-starting-style") || element.hasAttribute("data-ending-style")) {
        return
      }
      if (snapMoved) return

      const styles = window.getComputedStyle(element)
      const duration =
        cssTimeMs(styles.getPropertyValue("--motion-duration-normal")) *
        (Number.parseFloat(styles.getPropertyValue("--motion-scale")) || 0)
      if (duration <= 0) return

      const contentHeight = naturalContentHeight(element)
      const keyboardInset =
        Number.parseFloat(
          window.getComputedStyle(document.documentElement).getPropertyValue("--kb-inset"),
        ) || 0
      const maxHeight = 0.85 * window.innerHeight - keyboardInset
      const fraction =
        detent === "content"
          ? null
          : detent === "medium"
            ? DETENT_FRACTION.medium
            : detent === "large"
              ? DETENT_FRACTION.large
              : detent
      const settledOffset =
        fraction === null
          ? 0
          : Math.max(
              0,
              Math.min(contentHeight, maxHeight) -
                Math.min(fraction * window.innerHeight, maxHeight),
            )
      const target = Math.min(contentHeight + settledOffset, maxHeight)

      running?.cancel()
      running = null
      element.style.transition = "none"
      const run = element.animate([{ height: `${from}px` }, { height: `${target}px` }], {
        duration,
        easing: styles.getPropertyValue("--motion-ease-standard").trim() || "ease",
      })
      running = run
      const release = () => {
        if (running !== run) return
        running = null
        element.style.transition = ""
      }
      run.addEventListener("finish", release)
      run.addEventListener("cancel", release)
    })

    observer.observe(element)
    return () => {
      observer.disconnect()
      running?.cancel()
      running = null
      element.style.transition = ""
    }
  }, [element, detent])
}

function transitionMs(element: HTMLElement): number {
  const declared = window.getComputedStyle(element).transitionDuration.split(",")[0] ?? ""
  const seconds = Number.parseFloat(declared)
  return Number.isFinite(seconds) ? seconds * 1000 : 0
}

export interface SheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  detent?: SheetDetent
  defaultDetent?: SheetDetent
  onDetentChange?: (detent: SheetDetent) => void
  detents?: SheetDetent[]
  material?: SheetMaterial
  scaleBackground?: boolean
  modal?: boolean
  dismissible?: boolean
  stableHeight?: boolean
  children?: ReactNode
}

export function Sheet({
  open,
  defaultOpen,
  onOpenChange,
  detent,
  defaultDetent,
  onDetentChange,
  detents = ["content", "large"],
  material = "ultra-thick",
  scaleBackground = false,
  modal = true,
  dismissible = true,
  stableHeight = false,
  children,
}: SheetProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false)
  const resolvedOpen = open ?? uncontrolledOpen

  const [uncontrolledDetent, setUncontrolledDetent] = useState<SheetDetent>(
    defaultDetent ?? detents[0] ?? "content",
  )
  const resolvedDetent = detent ?? uncontrolledDetent
  const setDetent = (next: SheetDetent) => {
    if (detent === undefined) setUncontrolledDetent(next)
    if (next !== resolvedDetent) onDetentChange?.(next)
  }

  const triggerRef = useRef<HTMLElement | null>(null)
  const isWide = useWideForm()

  const [contentHeight, setContentHeight] = useState(0)
  const [lockedHeight, setLockedHeight] = useState<number | null>(null)
  const reportContentHeight = useCallback((height: number) => {
    setContentHeight((previous) => (Math.abs(previous - height) < 0.5 ? previous : height))
    if (stableHeight && resolvedOpen && height > 0) {
      setLockedHeight((previous) => previous ?? height)
    }
  }, [stableHeight, resolvedOpen])

  useEffect(() => {
    if (!resolvedOpen) setLockedHeight(null)
  }, [resolvedOpen])

  const handleOpenChange = (next: boolean, eventDetails?: { reason?: string; cancel?: () => void }) => {
    if (!next && !dismissible) {
      const reason = eventDetails?.reason
      if (reason === "swipe" || reason === "escape-key" || reason === "escapeKey" || reason === "outside-press" || reason === "outsidePress" || reason === "focus-out" || reason === "focusOut") {
        eventDetails?.cancel?.()
        return
      }
    }
    if (open === undefined) setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  const snapPoints = isWide || stableHeight ? undefined : detentsToSnapPoints(detents, contentHeight)
  const snapPoint = snapPoints ? detentToSnapPoint(resolvedDetent, contentHeight) : undefined
  const handleSnapPointChange = (
    next: number | string | null,
    eventDetails?: { reason?: string },
  ) => {
    const reason = eventDetails?.reason
    if (reason !== "swipe" && reason !== "drag") return
    if (next == null || !snapPoints) return
    const index = snapPoints.findIndex((value) => value === next)
    const nextDetent = index >= 0 ? detents[index] : undefined
    if (nextDetent !== undefined && nextDetent !== resolvedDetent) setDetent(nextDetent)
  }

  useEffect(() => {
    if (!resolvedOpen || !scaleBackground) return
    const target = findScaleTarget(triggerRef.current)
    if (!target) return
    acquireScale(target)
    return () => releaseScale(target)
  }, [resolvedOpen, scaleBackground])

  return (
    <SheetContext.Provider
      value={{
        open: resolvedOpen,
        modal,
        dismissible,
        material,
        detents,
        detent: resolvedDetent,
        setDetent,
        isWide,
        stableHeight,
        lockedHeight,
        requestClose: () => handleOpenChange(false),
        triggerRef,
        reportContentHeight,
      }}
    >
      <Drawer.Root
        disablePointerDismissal={!dismissible}
        modal={modal}
        onOpenChange={handleOpenChange}
        onSnapPointChange={handleSnapPointChange}
        open={resolvedOpen}
        snapPoint={snapPoint}
        snapPoints={snapPoints}
        swipeDirection="down"
      >
        {children}
      </Drawer.Root>
    </SheetContext.Provider>
  )
}

export function SheetTrigger({
  asChild,
  children,
  className,
  ref,
  ...props
}: ComponentProps<typeof Drawer.Trigger> & { asChild?: boolean }) {
  const context = useContext(SheetContext)
  const triggerClassName = cn(
    "cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-2",
    className,
  )
  const mergeRef = (node: HTMLButtonElement | null) => {
    if (context) context.triggerRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) ref.current = node
  }
  if (asChild && isValidElement(children)) {
    return (
      <Drawer.Trigger
        className={triggerClassName}
        data-slot="sheet-trigger"
        ref={mergeRef}
        render={children as ReactElement}
        {...props}
      />
    )
  }
  return (
    <Drawer.Trigger
      className={triggerClassName}
      data-slot="sheet-trigger"
      ref={mergeRef}
      {...props}
    >
      {children}
    </Drawer.Trigger>
  )
}

export interface SheetContentProps extends ComponentProps<typeof Drawer.Popup> {
  container?: HTMLElement | null
  themeVars?: ThemeVars
  radius?: "sm" | "md" | "default"
  fullscreen?: boolean
  showCloseButton?: boolean
}

export function SheetContent({
  children,
  className,
  container,
  ref,
  style,
  themeVars,
  radius = "default",
  fullscreen = false,
  showCloseButton = false,
  ...props
}: SheetContentProps) {
  const { material, modal, detent, stableHeight, lockedHeight, reportContentHeight } = useSheetContext("SheetContent")
  const portalContainer = useOverlayContainer(container)
  const [panel, setPanel] = useState<HTMLDivElement | null>(null)
  useAnimatedHeight(panel, detent, stableHeight)

  useLayoutEffect(() => {
    if (!panel) return
    if (stableHeight && lockedHeight !== null) {
      panel.style.height = `min(${Math.round(lockedHeight)}px, calc(85vh - var(--kb-inset, 0px)))`
    } else {
      panel.style.height = ""
    }
  }, [panel, stableHeight, lockedHeight])

  useLayoutEffect(() => {
    if (!panel) return
    const measure = () => reportContentHeight(naturalContentHeight(panel))
    measure()
    if (typeof ResizeObserver !== "function") return
    const observer = new ResizeObserver(measure)
    observer.observe(panel)
    return () => observer.disconnect()
  }, [panel, reportContentHeight])

  return (
    <Drawer.Portal container={portalContainer ?? undefined}>
      <Drawer.Backdrop
        className={cn(
          "fixed inset-0 z-[var(--z-scrim,300)] bg-(--harmony-mask-tertiary)",
          "transition-opacity duration-[calc(var(--motion-duration-normal)*var(--motion-scale))] ease-(--motion-ease-standard)",
          "data-starting-style:opacity-0 data-ending-style:opacity-0",
        )}
        data-sheet-scrim=""
      />
      <Drawer.Viewport className="fixed inset-0 z-[var(--z-sheet,400)] flex items-end justify-center pb-(--kb-inset) md6:items-center md6:pb-0">
        <Drawer.Popup
          className={cn(
            "flex w-full flex-col overflow-hidden text-foreground outline-none",
            "min-h-[240px] max-h-[calc(85vh-var(--kb-inset))]",
            "px-4 pt-2",
            "md6:w-[min(560px,90%)]",
            !fullscreen &&
              {
                sm: "rounded-t-[var(--radius-20)] md6:rounded-[var(--radius-20)]",
                md: "rounded-t-[var(--radius-28)] md6:rounded-[var(--radius-28)]",
                default: "rounded-t-[var(--radius-32)] md6:rounded-[var(--radius-32)]",
              }[radius],
            fullscreen &&
              "h-dvh max-h-dvh rounded-none px-0 pt-0 md6:w-full md6:rounded-none",
            !fullscreen &&
              "[padding-bottom:calc(max(0px,var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px))+max(0px,-1_*_var(--drawer-swipe-movement-y,0px)))]",
            !fullscreen &&
              "[transform:translateY(max(0px,calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px))))]",
            "transition-[transform] duration-[calc(var(--motion-duration-slow)*var(--motion-scale))] ease-(--motion-ease-entrance)",
            "data-swiping:transition-none data-swiping:select-none",
            "data-starting-style:[transform:translateY(calc(100%+2px))] data-ending-style:[transform:translateY(calc(100%+2px))]",
            "md6:[transform:none] md6:[padding-bottom:0]",
            SCROLL_REGION_CLASSES,
            sheetPanelVariants({ material }),
            className,
          )}
          data-slot="sheet-content"
          style={usePortalThemeStyle(themeVars, style)}
          ref={(node: HTMLDivElement | null) => {
            setPanel(node)
            if (typeof ref === "function") ref(node)
            else if (ref) ref.current = node
          }}
          {...props}
        >
          <OverlaySurfaceScope
            container={portalContainer}
            contentSelector='[data-slot="sheet-content"]'
            modal={modal}
          />
          {children}
          {showCloseButton ? (
            <SheetClose className="absolute! top-3 end-3" />
          ) : null}
          {!fullscreen && <SheetHandle />}
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  )
}

export function SheetForm({ className, ...props }: ComponentProps<"form">) {
  return (
    <form
      className={cn("flex min-h-0 w-full flex-1 flex-col", className)}
      data-slot="sheet-form"
      {...props}
    />
  )
}

export function SheetFormBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain touch-pan-y",
        className,
      )}
      data-slot="sheet-form-body"
      {...props}
    />
  )
}

export function SheetHeader({ className, children, ...props }: ComponentProps<"div">) {
  const kids = Children.toArray(children)
  const description = kids.filter((kid) => isValidElement(kid) && kid.type === SheetDescription)
  const row = kids.filter((kid) => !description.includes(kid))
  if (description.length === 0) {
    return (
      <div
        className={cn(
          "flex h-14 w-full shrink-0 items-center gap-8",
          "touch-none",
          className,
        )}
        data-slot="sheet-header"
        {...props}
      >
        {children}
      </div>
    )
  }
  return (
    <div className={cn("w-full shrink-0 touch-none", className)} data-slot="sheet-header" {...props}>
      <div className="flex h-14 w-full items-center gap-8">{row}</div>
      <div className="pb-3">{description}</div>
    </div>
  )
}

export function SheetTitle({ className, ...props }: ComponentProps<typeof Drawer.Title>) {
  return (
    <Drawer.Title
      className={cn(
        "min-w-0 flex-1 truncate text-[length:var(--text-2xl)] leading-[var(--leading-27)] font-bold text-foreground",
        className,
      )}
      data-slot="sheet-title"
      {...props}
    />
  )
}

export function SheetDescription({
  className,
  ...props
}: ComponentProps<typeof Drawer.Description>) {
  return (
    <Drawer.Description
      className={cn("text-[length:var(--text-sm)] leading-[var(--leading-19)] text-muted-foreground", className)}
      data-slot="sheet-description"
      {...props}
    />
  )
}

export function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mt-auto shrink-0",
        "pt-2 pb-[calc(16px+var(--safe-bottom))] md6:rounded-b-[var(--radius-32)]",
        "flex gap-4",
        "[&>*:nth-child(-n+2)]:flex-1 [&>*:nth-child(-n+2)]:min-w-0",
        "md6:justify-end md6:[&>*]:flex-none!",
        className,
      )}
      data-slot="sheet-footer"
      {...props}
    />
  )
}

export function SheetHandle({ className, ...props }: ComponentProps<"div">) {
  const context = useContext(SheetContext)

  const pillClasses = cn(
    "absolute! top-2 left-1/2 -translate-x-1/2 h-1 w-12 rounded-[var(--radius-2)]",
    "bg-(--harmony-icon-fourth)",
    "before:absolute before:content-[''] before:-inset-x-[20px] before:top-[-8px] before:bottom-[-34px]",
    className,
  )

  if (!context || context.isWide || context.stableHeight) {
    return <div aria-hidden="true" className={pillClasses} data-slot="sheet-handle" {...props} />
  }

  const { detents, detent, setDetent } = context
  const index = Math.max(0, detents.indexOf(detent))
  const step = (delta: number) => {
    const next = detents[Math.min(Math.max(index + delta, 0), detents.length - 1)]
    if (next !== undefined && next !== detent) setDetent(next)
  }

  return (
    <div
      aria-label="Sheet height"
      aria-orientation="vertical"
      aria-valuemax={detents.length - 1}
      aria-valuemin={0}
      aria-valuenow={index}
      aria-valuetext={String(detent)}
      className={cn(
        pillClasses,
        "cursor-grab touch-none select-none active:cursor-grabbing",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-2",
      )}
      data-slot="sheet-handle"
      onKeyDown={(event) => {
        if (event.key === "ArrowUp" || event.key === "ArrowRight") {
          event.preventDefault()
          step(1)
        } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
          event.preventDefault()
          step(-1)
        } else if (event.key === "Home") {
          event.preventDefault()
          const first = detents[0]
          if (first !== undefined && first !== detent) setDetent(first)
        } else if (event.key === "End") {
          event.preventDefault()
          const last = detents[detents.length - 1]
          if (last !== undefined && last !== detent) setDetent(last)
        }
      }}
      role="slider"
      tabIndex={0}
      {...props}
    />
  )
}

export function SheetClose({
  asChild,
  "aria-label": ariaLabel,
  className,
  children,
  ...props
}: ComponentProps<typeof Drawer.Close> & {
  asChild?: boolean
}) {
  const closable = useContext(SheetClosableContext)
  if (isDevelopment() && !closable) {
    console.error(
      "SheetClose is inside a SheetCard, which has no open state — pressing it cannot do anything. " +
        "Drop it, or use Sheet/SheetContent if the surface is meant to be dismissible.",
    )
  }

  if (asChild && isValidElement(children)) {
    return (
      <Drawer.Close
        aria-label={ariaLabel}
        className={className}
        data-slot="sheet-close"
        render={children as ReactElement}
        {...props}
      />
    )
  }

  return (
    <Drawer.Close
      aria-label={ariaLabel ?? "Close"}
      className={cn(
        "relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-20)]",
        "hm-material-floating-ultra-thin overflow-visible! text-(--harmony-icon-primary)",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-2",
        "after:absolute after:tap-extend-[2px] after:rounded-[var(--radius-20)] after:content-['']",
        className,
      )}
      data-slot="sheet-close"
      {...props}
    >
      {children ?? <Icon name="xmark" size={18} />}
    </Drawer.Close>
  )
}

const SheetClosableContext = createContext(true)

export function SheetCard({
  className,
  material = "ultra-thick",
  radius = "default",
  children,
  ...props
}: ComponentProps<"div"> & { material?: SheetMaterial; radius?: "sm" | "md" | "default" }) {
  return (
    <div
      className={cn(
        "relative flex w-full flex-col overflow-hidden",
        "min-h-[240px] max-h-[calc(85vh-var(--kb-inset))]",
        {
          sm: "rounded-[var(--radius-20)]",
          md: "rounded-[var(--radius-28)]",
          default: "rounded-[var(--radius-32)]",
        }[radius],
        "px-4 pt-2 pb-0 text-foreground",
        SCROLL_REGION_CLASSES,
        sheetPanelVariants({ material }),
        className,
      )}
      data-slot="sheet-card"
      {...props}
    >
      <SheetClosableContext.Provider value={false}>
        <Drawer.Root>{children}</Drawer.Root>
      </SheetClosableContext.Provider>
    </div>
  )
}

export { sheetPanelVariants }
