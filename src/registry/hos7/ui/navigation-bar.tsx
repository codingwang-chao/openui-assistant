import { cva, type VariantProps } from "class-variance-authority"
import { motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion"
import {
  Children,
  isValidElement,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react"

import { isDocked, usePublishDockRelease, useScrollDock } from "../hooks/use-scroll-collapse"
import { Slot } from "../lib/as-child"
import { useBackdropScheme, type BackdropScheme } from "../lib/backdrop-scheme"
import { isDevelopment } from "../lib/dev"
import { cn } from "../lib/utils"
import { useAppShellNavChrome, useAppShellScroll } from "./app-shell"
import { Button } from "./button"
import { Icon } from "./icon"

type NavigationBarVariant = "default" | "floating"
type NavigationBarScheme = BackdropScheme

const navigationBarVariants = cva("flex w-full flex-col text-foreground", {
  variants: {
    scheme: {
      light: "[--navigation-bar-mask:var(--navigation-bar-mask-light)]",
      dark: [
        "[--navigation-bar-mask:var(--navigation-bar-mask-dark)]",
        "[&_[data-slot=navigation-bar-title]]:text-(--harmony-font-on-primary)",
        "[&_[data-slot=navigation-bar-large-title]]:text-(--harmony-font-on-primary)",
        "[&_[data-slot=navigation-bar-subtitle]]:text-(--harmony-font-on-primary)",
        "[&_[data-slot=navigation-bar-end]_[data-slot=button]]:text-(--harmony-font-on-primary)",
        "[&_[data-slot=navigation-bar-start]_[data-slot=button]]:text-(--harmony-font-on-primary)",
      ].join(" "),
    },
    variant: {
      default: "",
      floating: "relative isolate",
    },
  },
  defaultVariants: { variant: "default" },
})

const navigationBarTitleVariants = cva(
  "min-w-0 truncate font-bold text-foreground font-(family-name:--font-title)",
  {
    variants: {
      size: {
        default: "text-[length:var(--text-5xl)] leading-[var(--leading-35)]",
        sm: "text-[length:var(--text-2xl)] leading-[var(--leading-27)]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

export interface NavigationBarTitleProps
  extends ComponentProps<"h1">,
    VariantProps<typeof navigationBarTitleVariants> {
  asChild?: boolean
}

export function NavigationBarTitle({
  asChild = false,
  size,
  className,
  ...props
}: NavigationBarTitleProps) {
  const Comp = asChild ? Slot : "h1"
  return (
    <Comp
      data-slot="navigation-bar-title"
      className={cn(navigationBarTitleVariants({ size }), className)}
      {...props}
    />
  )
}

export interface NavigationBarLargeTitleProps extends ComponentProps<"h1"> {
  asChild?: boolean
}

export function NavigationBarLargeTitle({
  asChild = false,
  className,
  ...props
}: NavigationBarLargeTitleProps) {
  const Comp = asChild ? Slot : "h1"
  return (
    <Comp
      data-slot="navigation-bar-large-title"
      className={cn(
        "min-w-0 truncate text-[length:var(--text-6xl)] leading-[var(--leading-40)] font-bold text-foreground font-(family-name:--font-title)",
        className,
      )}
      {...props}
    />
  )
}

export function NavigationBarSubtitle({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="navigation-bar-subtitle"
      className={cn(
        "min-w-0 truncate text-[length:var(--text-sm)] leading-[var(--leading-19)] font-normal text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

const actionCircle =
  "[&_[data-slot=button]]:size-[40px] [&_[data-slot=button]]:min-w-0 [&_[data-slot=button]]:rounded-[var(--radius-1000)] [&_[data-slot=button]]:p-0 " +
  "[&_[data-slot=button]_[data-slot=icon]]:size-[24px]! [&_[data-slot=button]_[data-slot=icon]]:text-[24px]!"

export function NavigationBarStart({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="navigation-bar-start"
      className={cn("flex shrink-0 items-center gap-2", actionCircle, className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function NavigationBarContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="navigation-bar-content"
      className={cn("flex min-w-0 flex-1 items-center xl10:me-auto xl10:max-w-[400px]", className)}
      {...props}
    />
  )
}

export function NavigationBarEnd({ className, children, ...props }: ComponentProps<"div">) {
  const actions = Children.count(children)
  if (actions > 3 && isDevelopment()) {
    console.error(
      `[NavigationBar] NavigationBarEnd holds ${actions} actions; the bar's trailing group fits three.`,
    )
  }

  return (
    <div
      data-slot="navigation-bar-end"
      className={cn("flex shrink-0 items-center gap-2", actionCircle, className)}
      {...props}
    >
      {children}
    </div>
  )
}

const DOCKED_TITLE_SCALE = 20 / 30

const MASK_FADE_IN = 16

const MASK_BLUR_PX = 3
const MASK_LAYERS = 2

function maskBand(index: number): { start: number; end: number } {
  const step = 65 / MASK_LAYERS
  return {
    end: 35 + step * (MASK_LAYERS - index),
    start: 35 + step * (MASK_LAYERS - index - 1),
  }
}

export interface NavigationBarProps extends ComponentProps<"header"> {
  variant?: NavigationBarVariant
  backLabel?: string
  scheme?: NavigationBarScheme
  autoScheme?: boolean
  onSchemeChange?: (scheme: NavigationBarScheme) => void
}

function NavigationBarMask({ scheme }: { scheme?: NavigationBarScheme }) {
  const scroll = useAppShellScroll()
  const fallback = useMotionValue(0)
  const k = useTransform(scroll ?? fallback, [0, MASK_FADE_IN], [0, 1], { clamp: true })

  return (
    <motion.div
      aria-hidden
      data-slot="navigation-bar-mask"
      data-scheme={scheme}
      className="pointer-events-none absolute inset-x-0 bottom-[-32px] [top:calc(-1*var(--safe-top,0px))]"
      style={{ "--k": k } as CSSProperties}
    >
      {Array.from({ length: MASK_LAYERS }, (_, index) => {
        const { start, end } = maskBand(index)
        const ramp = `linear-gradient(to bottom, #000 0%, #000 ${start}%, transparent ${end}%)`
        return (
          <div
            className="absolute inset-0"
            key={index}
            style={{
              backdropFilter: `blur(calc(${MASK_BLUR_PX}px * var(--k)))${
                index === 0 ? " saturate(120%)" : ""
              }`,
              WebkitBackdropFilter: `blur(calc(${MASK_BLUR_PX}px * var(--k)))`,
              maskImage: ramp,
              WebkitMaskImage: ramp,
            }}
          />
        )
      })}
      <div
        className="absolute inset-0 [background:var(--navigation-bar-mask)] [opacity:var(--k)]"
      />
    </motion.div>
  )
}

export function NavigationBar({
  variant = "default",
  scheme,
  autoScheme = false,
  onSchemeChange,
  backLabel = "Back",
  className,
  children,
  ...props
}: NavigationBarProps) {
  const barRef = useRef<HTMLElement>(null)
  const navigation = useAppShellNavChrome()?.navigation
  const backAction =
    navigation && navigation.depth >= 2
      ? navigation.depth === 2
        ? navigation.backToRoot
        : navigation.back
      : null
  const lit = useBackdropScheme(barRef, {
    declared: scheme ?? "light",
    enabled: autoScheme && variant === "floating",
    onChange: onSchemeChange,
  })
  const ink = autoScheme && variant === "floating" ? lit : scheme
  const kids = Children.toArray(children)
  const pick = (type: unknown) => kids.filter((kid) => isValidElement(kid) && kid.type === type)
  const start = pick(NavigationBarStart)
  const back =
    backAction === null ? null : (
      <NavigationBarStart data-back="">
        <Button
          aria-label={backLabel}
          material={variant === "floating" ? "ultra-thin" : undefined}
          onClick={backAction}
          size="icon-lg"
          variant="ghost"
        >
          <Icon name="chevron_left" />
        </Button>
      </NavigationBarStart>
    )
  const leading = back ?? start
  const end = pick(NavigationBarEnd)
  const content = pick(NavigationBarContent)
  const largeTitle = pick(NavigationBarLargeTitle)
  const subtitle = pick(NavigationBarSubtitle)
  const title = pick(NavigationBarTitle)
  const hasLarge = largeTitle.length > 0

  const hasEndActions = end.some((slot) => {
    if (!isValidElement(slot)) return false
    return Children.toArray((slot.props as { children?: ReactNode }).children).length > 0
  })

  if (isDevelopment()) {
    if (backAction !== null && start.length > 0) {
      console.error(
        "[NavigationBar] A pushed page's bar owns its back button; remove the NavigationBarStart child. " +
          "The bar returns to the first-level page on the second level, and pops one screen deeper than that.",
      )
    }
    if (hasLarge && !hasEndActions) {
      console.error(
        "[NavigationBar] This bar has a NavigationBarLargeTitle but no actions in NavigationBarEnd, so its " +
          "56px action row renders as an empty band above the title. First-level, plain: the title shares " +
          "the action row — use <NavigationBarTitle size=\"sm\"> with no NavigationBarEnd. First-level, " +
          "emphasised (the large title, title below the row) is for a page that HAS actions, so the row is " +
          "carrying something. Render an action button, or drop the large title.",
      )
    }
    const picked = start.length + end.length + content.length + largeTitle.length + subtitle.length + title.length
    if (picked < kids.length) {
      console.error(
        `[NavigationBar] ${kids.length - picked} of its children matched no slot and will not render. ` +
          "The bar sorts its direct children by part — NavigationBarStart, NavigationBarContent, " +
          "NavigationBarTitle, NavigationBarLargeTitle, NavigationBarSubtitle, NavigationBarEnd. " +
          "Do not wrap them in a Fragment or another element; pass each part as a direct child.",
      )
    }
  }

  const progress = useScrollDock({ enabled: hasLarge })

  usePublishDockRelease(barRef, progress, {
    enabled: hasLarge && variant === "default",
  })

  const largeTitleRef = useRef<HTMLDivElement | null>(null)
  const movingRef = useRef<HTMLDivElement | null>(null)
  const rowRef = useRef<HTMLDivElement | null>(null)
  const [titleTravel, setTitleTravel] = useState(0)
  const [startOffset, setStartOffset] = useState(0)
  useLayoutEffect(() => {
    const moving = movingRef.current
    const row = rowRef.current
    if (!hasLarge || !moving || !row) return
    const heading = moving.querySelector("[data-slot=navigation-bar-large-title]")
    if (!(heading instanceof HTMLElement)) return
    const nav = row.closest("[data-slot=navigation-bar]") as HTMLElement
    const layoutTop = (element: HTMLElement) => {
      let top = 0
      let node: HTMLElement | null = element
      while (node) {
        top += node.offsetTop
        node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null
      }
      return top
    }
    const navTop = layoutTop(nav)
    const movingTop = layoutTop(moving) - navTop
    const rowTop = layoutTop(row) - navTop
    const headingBoxHeight = heading.offsetHeight
    const dockedTop = rowTop + (row.offsetHeight - headingBoxHeight * DOCKED_TITLE_SCALE) / 2
    const scaledHeadingTop = movingTop + heading.offsetTop * DOCKED_TITLE_SCALE
    setTitleTravel(Math.max(0, scaledHeadingTop - dockedTop))
    const start = row.querySelector("[data-slot=navigation-bar-start]")
    if (start instanceof HTMLElement) {
      setStartOffset(start.getBoundingClientRect().width + 8)
    } else {
      setStartOffset(0)
    }
  }, [hasLarge, backAction !== null, start.length > 0])

  const [docked, setDocked] = useState(false)
  useMotionValueEvent(progress, "change", (value) => {
    setDocked((previous) => (previous === isDocked(value) ? previous : isDocked(value)))
  })

  const blockRows = useTransform(progress, (value) => `${1 - value}fr`)
  const titleY = useTransform(progress, (value) => -titleTravel * value)
  const titleX = useTransform(progress, (value) => startOffset * value)
  const titleScale = useTransform(progress, (value) => 1 + (DOCKED_TITLE_SCALE - 1) * value)
  const subtitleOpacity = useTransform(progress, (value) => Math.max(0, 1 - value * 2))

  return (
    <header
      data-slot="navigation-bar"
      data-variant={variant}
      data-scheme={variant === "floating" ? ink : undefined}
      data-scheme-auto={autoScheme && variant === "floating" ? "" : undefined}
      ref={barRef}
      data-collapsed={hasLarge ? String(docked) : undefined}
      className={cn(
        navigationBarVariants({ scheme: ink, variant }),
        "[padding-inline:var(--page-margin)]",
        className,
      )}
      {...props}
    >
      {variant === "floating" && <NavigationBarMask scheme={ink} />}
      <div className="relative flex h-[56px] w-full items-center gap-2" ref={rowRef}>
        {leading}
        {content.length > 0 ? (
          content
        ) : (
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            {hasLarge ? null : (
              <>
                {title}
                {subtitle}
              </>
            )}
          </div>
        )}
        {end}
      </div>

      {hasLarge && (
        <motion.div
          className="relative grid"
          ref={largeTitleRef}
          style={{ gridTemplateRows: blockRows }}
        >
          <div className="min-h-0">
            <motion.div
              className="flex origin-top-left flex-col gap-0.5 pt-2 pb-3"
              ref={movingRef}
              style={{ scale: titleScale, y: titleY, x: titleX }}
            >
              {largeTitle}
              <motion.div style={{ opacity: subtitleOpacity }}>{subtitle}</motion.div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </header>
  )
}

export { navigationBarVariants, navigationBarTitleVariants }
