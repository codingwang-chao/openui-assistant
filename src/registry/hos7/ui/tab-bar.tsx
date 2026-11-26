import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react"
import { cva } from "class-variance-authority"

import { Slot } from "../lib/as-child"
import { useBackdropScheme, type BackdropScheme } from "../lib/backdrop-scheme"
import { isDevelopment } from "../lib/dev"
import { HAS_FILL, type FilledIconName, type IconName } from "../lib/icon-names"
import { pressMotion } from "../lib/motion"
import { cn } from "../lib/utils"
import { Icon, type IconProps } from "./icon"

type TabBarMaterial = "thin" | "ultra-thin" | "smooth"

const TabBarContext = createContext<{
  value: string | undefined
  setValue: (value: string) => void
  material: TabBarMaterial
  form: "default" | "flat"
  labelPlacement: "bottom" | "end"
  labelVisibility: "always" | "active" | "never"
  indicator: "none" | "pill"
} | null>(null)

const TabBarTriggerContext = createContext<{ active: boolean }>({ active: false })

const tabBarVariants = cva("isolate flex flex-col px-3", {
  variants: {
    form: {
      default:
        "mx-auto mt-4 rounded-full py-1 mb-[var(--tab-bar-safe-area,max(env(safe-area-inset-bottom,0px),var(--frame-safe-bottom,0px),8px))]",
      flat: "w-full border-t-[0.5px] border-border rounded-none pb-[var(--tab-bar-safe-area,max(env(safe-area-inset-bottom,0px),var(--frame-safe-bottom,0px)))]",
    },
    scheme: {
      light: [
        "[--tab-bar-inactive-label:var(--tab-bar-inactive-label-override,var(--muted-foreground))]",
        "[--tab-bar-inactive-icon:var(--tab-bar-inactive-icon-override,var(--harmony-icon-primary))]",
        "[--tab-bar-active:var(--accent-foreground)]",
      ].join(" "),
      dark: [
        "[--tab-bar-inactive-label:var(--harmony-font-on-primary)]",
        "[--tab-bar-inactive-icon:var(--harmony-font-on-primary)]",
        "[--tab-bar-active:color-mix(in_oklab,var(--accent-foreground),white_28%)]",
      ].join(" "),
    },
  },
  defaultVariants: { form: "default", scheme: "light" },
})

export interface TabBarProps extends Omit<ComponentProps<"nav">, "onChange" | "defaultValue"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  form?: "default" | "flat"
  labelPlacement?: "bottom" | "end"
  labelVisibility?: "always" | "active" | "never"
  indicator?: "none" | "pill"
  inactiveTone?: "default" | "muted"
  projection?: "auto" | "bottom" | "side"
  material?: TabBarMaterial
  scheme?: BackdropScheme
  autoScheme?: boolean
  onSchemeChange?: (scheme: BackdropScheme) => void
}

export function TabBar({
  value,
  defaultValue,
  onValueChange,
  form = "default",
  labelPlacement = "bottom",
  labelVisibility = "always",
  indicator = "none",
  inactiveTone = "default",
  material = "thin",
  projection = "auto",
  scheme = "light",
  autoScheme = false,
  onSchemeChange,
  className,
  children,
  ...props
}: TabBarProps) {
  const [internal, setInternal] = useState<string | undefined>(defaultValue)
  const isControlled = value !== undefined
  const active = isControlled ? value : internal
  const barRef = useRef<HTMLElement>(null)
  const lit = useBackdropScheme(barRef, {
    declared: scheme,
    enabled: autoScheme,
    onChange: onSchemeChange,
  })
  const ink = autoScheme ? lit : scheme

  function setValue(next: string) {
    if (!isControlled) setInternal(next)
    onValueChange?.(next)
  }

  const kids = Children.toArray(children)
  const isAccessory = (kid: ReactNode): kid is ReactElement<TabBarAccessoryProps> =>
    isValidElement<TabBarAccessoryProps>(kid) && kid.type === TabBarAccessory
  const isAdjacent = (kid: ReactNode) => isAccessory(kid) && kid.props.dock === "adjacent"
  const isDisc = (kid: ReactNode) => isValidElement(kid) && kid.type === TabBarAccessoryDisc
  const isCenter = (kid: ReactNode) => isValidElement(kid) && kid.type === TabBarCenterAction
  const accessory = kids.filter((k) => isAccessory(k) && !isAdjacent(k))
  const companions = kids.filter((k) => isAdjacent(k) || isDisc(k))
  const center = kids.find(isCenter)
  const triggers = kids.filter((k) => !isAccessory(k) && !isDisc(k) && !isCenter(k))

  const count = triggers.length
  const hasLabels = triggers.some(
    (trigger) =>
      isValidElement(trigger) &&
      hasLabel((trigger.props as { children?: ReactNode }).children),
  )
  const centerAt = center === undefined ? undefined : Math.ceil(count / 2)

  const floatingWidth: Record<number, string> = {
    2: "w-[160px]",
    3: "w-[236px]",
    4: "w-[328px]",
    5: "w-[328px]",
  }

  const companionKind =
    companions.length === 0 ? undefined : companions.some(isAdjacent) ? "bar" : "disc"
  const musicWidth =
    companionKind === "bar"
      ? "shrink-0 basis-[56px] min-w-[56px] px-1"
      : companionKind === "disc"
        ? "shrink-0 basis-[264px] min-w-[264px]"
        : undefined

  const sideCapable = form === "default" && companionKind === undefined
  const sideAtAllBands = projection === "side" && sideCapable
  if (isDevelopment() && projection === "side" && !sideCapable) {
    console.error(
      `[TabBar] projection="side" needs the capsule composition (form="default", no adjacent accessory or disc); this bar is ` +
        `${companionKind ? `a ${companionKind} companion row` : 'a "flat" bar'}, which has no side form. ` +
        `Falling back to the bottom row at every band. See the Plan-042 gap register.`,
    )
  }
  const resolvedProjection = sideAtAllBands ? "side" : projection === "auto" && sideCapable ? "auto" : "bottom"

  const sidebar =
    resolvedProjection === "bottom"
      ? 
        undefined
      : resolvedProjection === "side"
        ? [
            "h-auto w-(--tab-bar-w)",
            "px-1 py-3",
            "my-auto ms-4",
          ].join(" ")
        : [
            "lg8:h-auto lg8:w-(--tab-bar-w)",
            "lg8:px-1 lg8:py-3",
            "lg8:my-auto lg8:ms-4",
          ].join(" ")

  const sidebarLabelOverride =
    labelPlacement === "end"
      ? resolvedProjection === "side"
        ? " [&_[data-slot=tab-bar-trigger]]:flex-col [&_[data-slot=tab-bar-trigger]]:gap-0.5"
        : " lg8:[&_[data-slot=tab-bar-trigger]]:flex-col lg8:[&_[data-slot=tab-bar-trigger]]:gap-0.5"
      : ""
  const sidebarRail =
    resolvedProjection === "bottom"
      ? undefined
      : resolvedProjection === "side"
        ? "h-auto flex-col gap-1 [&_[data-slot=tab-bar-trigger]]:h-[72px] [&_[data-slot=tab-bar-trigger]]:flex-none" +
          sidebarLabelOverride
        : "lg8:h-auto lg8:flex-col lg8:gap-1 lg8:[&_[data-slot=tab-bar-trigger]]:h-[72px] lg8:[&_[data-slot=tab-bar-trigger]]:flex-none" +
          sidebarLabelOverride

  const bar = (
    <nav
      data-slot="tab-bar"
      data-count={count}
      data-companion={companionKind}
      data-form={form}
      data-projection={resolvedProjection}
      data-scheme={ink}
      data-scheme-auto={autoScheme ? "" : undefined}
      data-inactive-tone={inactiveTone === "muted" ? "muted" : undefined}
      ref={barRef}
      className={cn(
        tabBarVariants({ form, scheme: ink }),
        musicWidth ??
          (form === "default" ? (floatingWidth[count] ?? "w-fit max-w-[360px]") : "w-full"),
        form === "flat"
          ? undefined
          : accessory.length > 0 || center !== undefined
            ? hasLabels
              ? "min-h-[56px]"
              : "min-h-[52px]"
            : hasLabels
              ? "h-[56px]"
              : "h-[52px]",
        center !== undefined && "overflow-visible",
        companions.length > 0 && "mb-0",
        sidebar,
        form === "flat" ? "hm-material-tabs" : `hm-material-floating-${material}`,
        "[font-family:HarmonyHeiTi] text-[length:var(--text-3xs)] leading-[var(--leading-14)] font-medium",
        inactiveTone === "muted" && "[--tab-bar-inactive-icon:var(--harmony-icon-secondary)]",
        className
      )}
      {...props}
    >
      {accessory}
      <div
        className={cn(
          "flex w-full flex-row items-stretch",
          form === "flat" || hasLabels ? "h-[48px]" : "h-[44px]",
          indicator === "pill" && "justify-around items-center",
          sidebarRail,
        )}
      >
        {centerAt === undefined ? (
          triggers
        ) : (
          <>
            {triggers.slice(0, centerAt)}
            {center}
            {triggers.slice(centerAt)}
          </>
        )}
      </div>
    </nav>
  )

  return (
    <TabBarContext.Provider
      value={{ value: active, setValue, material, form, labelPlacement, labelVisibility, indicator }}
    >
      {companions.length > 0 ? (
        <div
          data-slot="tab-bar-row"
          className="mx-auto flex w-fit flex-row items-center gap-2 mb-[var(--tab-bar-safe-area,max(env(safe-area-inset-bottom,0px),var(--frame-safe-bottom,0px),8px))]"
        >
          {bar}
          {companions}
        </div>
      ) : (
        bar
      )}
    </TabBarContext.Provider>
  )
}

export interface TabBarTriggerProps extends Omit<ComponentProps<"button">, "value"> {
  value: string
  asChild?: boolean
}

export function TabBarTrigger({
  value,
  asChild = false,
  className,
  children,
  onClick,
  ...props
}: TabBarTriggerProps) {
  const context = useContext(TabBarContext)
  if (!context) {
    throw new Error(
      "TabBarTrigger must render inside a TabBar — the bar owns the active destination."
    )
  }
  const active = context.value === value
  const Comp = asChild ? Slot : "button"
  const labelled = hasLabel(children)

  if (
    isDevelopment() &&
    !labelled &&
    props["aria-label"] === undefined &&
    props["aria-labelledby"] === undefined
  ) {
    console.error(
      "[TabBar] TabBarTrigger renders no TabBarLabel and has no aria-label, so its " +
        "destination has no accessible name — an icon is decorative and a screen " +
        "reader announces nothing. Add a <TabBarLabel>, or an aria-label if the bar " +
        "is meant to be icon-only.",
    )
  }

  return (
    <TabBarTriggerContext.Provider value={{ active }}>
      <Comp
        data-slot="tab-bar-trigger"
        data-state={active ? "active" : "inactive"}
        data-label-placement={context.labelPlacement === "end" ? "end" : undefined}
        data-indicator={context.indicator === "pill" ? "pill" : undefined}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5",
          "h-[48px] p-1",
          "appearance-none bg-transparent select-none outline-none",
          "text-(--tab-bar-inactive-label) data-[state=active]:text-(--tab-bar-active)",
          pressMotion,
          "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-solid focus-visible:outline-ring",
          "disabled:pointer-events-none disabled:opacity-40",
          context.labelPlacement === "end" && "flex-row gap-1",
          context.indicator === "pill" &&
            "relative flex-none self-center h-10 px-3 rounded-full data-[state=active]:bg-(--tab-bar-indicator) [--tab-bar-indicator:color-mix(in_oklab,var(--tab-bar-active),transparent_80%)] after:absolute after:content-[''] after:tap-extend-[4px]",
          context.indicator === "pill" && !labelled && "min-w-12",
          className
        )}
        onClick={(event) => {
          onClick?.(event)
          context.setValue(value)
        }}
        {...(asChild ? {} : { type: "button" as const })}
        {...props}
      >
        {children}
      </Comp>
    </TabBarTriggerContext.Provider>
  )
}

export interface TabBarIconProps extends Omit<ComponentProps<"span">, "children"> {
  name: IconName
  size?: number | string
}

export function TabBarIcon({ name, className, ...props }: TabBarIconProps) {
  const { active } = useContext(TabBarTriggerContext)

  const iconProps = (
    HAS_FILL.has(name) ? { filled: true, name: name as FilledIconName } : { name }
  ) as IconProps

  const inactiveIconColor = active ? undefined : "text-(--tab-bar-inactive-icon)"

  return (
    <Icon
      {...iconProps}
      data-slot="tab-bar-icon"
      className={cn(
        "shrink-0 transition-[color] duration-[calc(var(--motion-duration-fast)*var(--motion-scale))] ease-(--motion-ease-standard)",
        inactiveIconColor,
        className
      )}
      {...props}
    />
  )
}

function hasLabel(children: ReactNode): boolean {
  return Children.toArray(children).some((child) => {
    if (!isValidElement(child)) return false
    if (child.type === TabBarLabel) return true
    const nested = (child.props as { children?: ReactNode }).children
    return nested === undefined ? false : hasLabel(nested)
  })
}

export function TabBarLabel({ className, ...props }: ComponentProps<"span">) {
  const bar = useContext(TabBarContext)
  const trigger = useContext(TabBarTriggerContext)
  const hidden =
    bar !== null &&
    (bar.labelVisibility === "never" ||
      (bar.labelVisibility === "active" && !trigger.active))
  return (
    <span
      data-slot="tab-bar-label"
      className={cn(
        "min-w-0 truncate leading-[var(--leading-14)] md6:text-left",
        hidden && "sr-only",
        className
      )}
      {...props}
    />
  )
}

export interface TabBarBadgeProps extends ComponentProps<"span"> {
  children?: ReactNode
}

export function TabBarBadge({ className, children, ...props }: TabBarBadgeProps) {
  const isCount = children != null && children !== ""
  return (
    <span
      data-slot="tab-bar-badge"
      aria-hidden={isCount ? undefined : true}
      className={cn(
        "pointer-events-none absolute top-1 left-1/2 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground",
        isCount
          ? "ml-1 h-[16px] min-w-[16px] px-1 text-[length:var(--text-3xs)] leading-none font-medium tabular-nums"
          : "ml-2 size-[8px]",
        className
      )}
      {...props}
    >
      {isCount ? children : null}
    </span>
  )
}

type TabBarAccessoryDock = "inline" | "adjacent"

export interface TabBarAccessoryProps extends ComponentProps<"div"> {
  dock?: TabBarAccessoryDock
}

export function TabBarAccessory({
  dock = "inline",
  className,
  ...props
}: TabBarAccessoryProps) {
  const context = useContext(TabBarContext)
  const adjacent = dock === "adjacent"
  return (
    <div
      data-slot="tab-bar-accessory"
      data-dock={dock}
      className={cn(
        "flex items-center",
        adjacent
          ? [
              "h-[56px] shrink-0 basis-[264px] min-w-[264px] gap-2.5 rounded-full py-1.5 pr-3.5 pl-1.5",
              `hm-material-floating-${context?.material ?? "thin"}`,
              "pointer-events-auto",
            ]
          : "w-full gap-3 px-4 py-2",
        className
      )}
      {...props}
    />
  )
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export interface TabBarAccessoryDiscProps extends Omit<ComponentProps<"button">, "value"> {
  value: number
  min?: number
  max?: number
}

export function TabBarAccessoryDisc({
  value,
  min = 0,
  max = 100,
  className,
  children,
  ...props
}: TabBarAccessoryDiscProps) {
  const context = useContext(TabBarContext)
  const range = max - min
  const fraction = range > 0 ? clamp((value - min) / range, 0, 1) : 0

  return (
    <button
      data-slot="tab-bar-accessory-disc"
      type="button"
      className={cn(
        "grid size-[56px] shrink-0 cursor-pointer appearance-none place-items-center rounded-full bg-transparent p-0",
        "pointer-events-auto select-none outline-none",
        `hm-material-floating-${context?.material ?? "thin"}`,
        "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-solid focus-visible:outline-ring",
        "disabled:pointer-events-none disabled:opacity-40",
        className
      )}
      {...props}
    >
      <span className="col-start-1 row-start-1 size-full overflow-hidden rounded-full">
        {children}
      </span>
      <svg
        aria-hidden="true"
        className="col-start-1 row-start-1 size-full"
        fill="none"
        focusable="false"
        viewBox="0 0 56 56"
      >
        <circle
          className="stroke-(--harmony-comp-background-tertiary)"
          cx="28"
          cy="28"
          pathLength={360}
          r="27"
          strokeWidth="2"
        />
        <circle
          className="stroke-(--tab-bar-active) transition-[stroke-dashoffset] duration-[calc(var(--motion-duration-normal)*var(--motion-scale))] ease-(--motion-ease-standard)"
          cx="28"
          cy="28"
          pathLength={360}
          r="27"
          strokeDasharray="360 360"
          strokeDashoffset={360 - fraction * 360}
          strokeLinecap="round"
          strokeWidth="2"
          transform="rotate(-90 28 28)"
        />
      </svg>
    </button>
  )
}

export interface TabBarCenterActionProps extends Omit<ComponentProps<"button">, "value"> {
  overshoot?: boolean
  variant?: "default" | "glass"
}

export function TabBarCenterAction({
  className,
  children,
  overshoot = true,
  variant = "default",
  ...props
}: TabBarCenterActionProps) {
  const context = useContext(TabBarContext)
  const stamped = overshoot && context?.form === "flat"
  return (
    <button
      data-slot="tab-bar-center-action"
      data-overshoot={stamped ? "" : undefined}
      type="button"
      className={cn(
        "mx-1 grid shrink-0 cursor-pointer appearance-none place-items-center rounded-full bg-transparent p-0",
        "overflow-visible outline-none",
        stamped
          ? "-my-3 size-14 select-none bg-primary text-primary-foreground shadow-(--shadow-floating-md)"
          : cn(
              "size-10 select-none self-center relative after:absolute after:content-[''] after:tap-extend-[4px]",
              variant === "glass"
                ? `hm-material-floating-${context?.material ?? "thin"}`
                : "bg-primary text-primary-foreground",
            ),
        pressMotion,
        "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-solid focus-visible:outline-ring",
        "disabled:pointer-events-none disabled:opacity-40",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export { tabBarVariants }
