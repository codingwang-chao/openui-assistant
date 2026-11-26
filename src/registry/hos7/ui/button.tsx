import { cva, type VariantProps } from "class-variance-authority"
import { useRef, type ComponentProps } from "react"

import { Slot } from "../lib/as-child"
import { useBackdropScheme, type BackdropScheme } from "../lib/backdrop-scheme"
import { pressMotion } from "../lib/motion"
import { cn } from "../lib/utils"
import { Badge, type BadgeProps } from "./badge"

const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap",
    "font-medium outline-none select-none",
    pressMotion,
    "[--button-hover-wash:var(--button-harmony-hover)]",
    "[--button-pressed-wash:var(--button-harmony-pressed)]",
    "hover:[--hm-wash:var(--button-hover-wash)]",
    "active:[--hm-wash:var(--button-pressed-wash)]",
    "hover:bg-[linear-gradient(var(--button-hover-wash),var(--button-hover-wash))]",
    "active:bg-[linear-gradient(var(--button-pressed-wash),var(--button-pressed-wash))]",
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-2",
    "disabled:pointer-events-none disabled:opacity-40",
    "border-[length:var(--button-border-width)]",
    "border-[color:var(--button-border-color,var(--border))]",
    "relative after:absolute after:content-['']",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary:
          "bg-(--button-harmony-tertiary) [--button-pressed-wash:var(--button-harmony-hover)]",
        destructive: "bg-(--button-harmony-tertiary) text-destructive",
        ghost: "[--button-pressed-wash:var(--button-harmony-tertiary)]",
      },
      size: {
        default:
          "h-10 min-w-[120px] gap-2 rounded-[var(--radius-20)] px-4 text-[length:var(--text-base)] leading-[var(--leading-21)] after:inset-x-0 after:tap-extend-y-[4px] " +
          "[&_[data-icon=inline-start]]:size-[24px]! [&_[data-icon=inline-start]]:text-[24px]! " +
          "[&_[data-icon=inline-end]]:size-[24px]! [&_[data-icon=inline-end]]:text-[24px]!",
        sm:
          "h-7 min-w-[72px] gap-1 rounded-[var(--radius-14)] px-2 text-[length:var(--text-sm)] leading-[var(--leading-20)] after:tap-extend-[10px] " +
          "[&_[data-icon=inline-start]]:size-[16px]! [&_[data-icon=inline-start]]:text-[16px]! " +
          "[&_[data-icon=inline-end]]:size-[16px]! [&_[data-icon=inline-end]]:text-[16px]!",
        icon:
          "size-7 gap-1.5 rounded-full p-1.5 after:tap-extend-[10px] " +
          "[&_[data-icon=inline-start]]:size-[16px]! [&_[data-icon=inline-start]]:text-[16px]! " +
          "[&_[data-icon=inline-end]]:size-[16px]! [&_[data-icon=inline-end]]:text-[16px]! " +
          "[&>[data-slot=icon]]:size-[16px]! [&>[data-slot=icon]]:text-[16px]!",
        "icon-lg":
          "size-10 gap-2 rounded-full p-2 after:tap-extend-[4px] " +
          "[&_[data-icon=inline-start]]:size-[24px]! [&_[data-icon=inline-start]]:text-[24px]! " +
          "[&_[data-icon=inline-end]]:size-[24px]! [&_[data-icon=inline-end]]:text-[24px]! " +
          "[&>[data-slot=icon]]:size-[24px]! [&>[data-slot=icon]]:text-[24px]!",
      },
      shape: {
        default: "",
        pill: "rounded-full",
      },
      material: {
        "ultra-thin": "hm-material-floating-ultra-thin bg-transparent overflow-visible!",
        thin: "hm-material-floating-thin bg-transparent overflow-visible!",
        regular: "hm-material-floating-regular bg-transparent overflow-visible!",
        thick: "hm-material-floating-thick bg-transparent overflow-visible!",
        "ultra-thick":
          "hm-material-floating-ultra-thick bg-transparent overflow-visible! before:shadow-[var(--harmony-floating-ultra-thick-edge)] after:pointer-events-auto! after:shadow-none!",
        smooth: "hm-material-floating-smooth bg-transparent overflow-visible!",
      },
      tone: {
        accent: "",
        neutral: "",
        muted: "",
      },
      scheme: {
        light: "",
        dark: "",
      },
    },
    compoundVariants: [
      { variant: "ghost", tone: "accent", className: "text-(--accent-foreground)" },
      { variant: "ghost", tone: "neutral", className: "text-foreground" },
      { variant: "ghost", tone: "muted", className: "text-muted-foreground" },
      { variant: "secondary", tone: "accent", className: "text-(--accent-foreground)" },
      { variant: "secondary", tone: "neutral", className: "text-foreground" },
      { variant: "secondary", tone: "muted", className: "text-muted-foreground" },
      {
        variant: "default",
        material: ["ultra-thin", "thin", "regular", "thick", "ultra-thick", "smooth"],
        className: "bg-primary! before:hidden!",
      },
      {
        variant: "destructive",
        material: ["ultra-thin", "thin", "regular", "thick", "ultra-thick", "smooth"],
        className: "text-destructive",
      },
      {
        variant: ["ghost", "secondary"],
        material: ["ultra-thin", "thin", "regular", "thick", "ultra-thick", "smooth"],
        scheme: "light",
        className: "text-(--on-media-ink)",
      },
      {
        variant: ["ghost", "secondary"],
        material: ["ultra-thin", "thin", "regular", "thick", "ultra-thick", "smooth"],
        scheme: "dark",
        className: "text-(--on-media-foreground)",
      },
      { material: "ultra-thick", size: "default", className: "after:inset-x-0! after:tap-extend-y-[4px]!" },
      { material: "ultra-thick", size: "sm", className: "after:tap-extend-[10px]!" },
      { material: "ultra-thick", size: "icon", className: "after:tap-extend-[10px]!" },
      { material: "ultra-thick", size: "icon-lg", className: "after:tap-extend-[4px]!" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "default",
      tone: "accent",
    },
  }
)

type CvaVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>
type CvaSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>

export type ButtonVariantAlias = "outline" | "link"
export type ButtonSizeAlias = "lg" | "xs" | "icon-sm" | "icon-xs"

type ButtonVariant = CvaVariant | ButtonVariantAlias
type ButtonSize = CvaSize | ButtonSizeAlias

const VARIANT_ALIAS: Record<ButtonVariantAlias, CvaVariant> = {
  outline: "secondary",
  link: "ghost",
}

const SIZE_ALIAS: Record<ButtonSizeAlias, CvaSize> = {
  lg: "default",
  xs: "sm",
  "icon-sm": "icon",
  "icon-xs": "icon",
}

const isVariantAlias = (value: ButtonVariant): value is ButtonVariantAlias =>
  Object.prototype.hasOwnProperty.call(VARIANT_ALIAS, value)

const isSizeAlias = (value: ButtonSize): value is ButtonSizeAlias =>
  Object.prototype.hasOwnProperty.call(SIZE_ALIAS, value)

const resolveVariant = (value: ButtonVariant | null | undefined): CvaVariant | null | undefined =>
  value == null ? value : isVariantAlias(value) ? VARIANT_ALIAS[value] : value

const resolveSize = (value: ButtonSize | null | undefined): CvaSize | null | undefined =>
  value == null ? value : isSizeAlias(value) ? SIZE_ALIAS[value] : value

export interface ButtonProps
  extends ComponentProps<"button">,
    Omit<VariantProps<typeof buttonVariants>, "variant" | "size"> {
  variant?: ButtonVariant | null
  size?: ButtonSize | null
  asChild?: boolean
  labelPlacement?: "end" | "bottom"
  scheme?: BackdropScheme
  autoScheme?: boolean
  onSchemeChange?: (scheme: BackdropScheme) => void
}

export function Button({
  asChild,
  autoScheme = false,
  className,
  labelPlacement = "end",
  material,
  onSchemeChange,
  ref,
  scheme,
  shape,
  size: sizeProp,
  tone,
  variant: variantProp,
  ...props
}: ButtonProps) {
  const size = resolveSize(sizeProp)
  const variant = resolveVariant(variantProp)
  const iconOnly = size === "icon" || size === "icon-lg"
  const resolvedTone = tone ?? (iconOnly ? "neutral" : undefined)
  const resolvedVariant = variant ?? (iconOnly ? "ghost" : undefined)
  const innerRef = useRef<HTMLButtonElement | null>(null)
  const setRef = (node: HTMLButtonElement | null) => {
    innerRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) (ref as { current: HTMLButtonElement | null }).current = node
  }
  const glass = material !== undefined
  const inkBearer = glass && (resolvedVariant === "ghost" || resolvedVariant === "secondary")
  const lit = useBackdropScheme(innerRef, {
    declared: scheme ?? "light",
    enabled: autoScheme && inkBearer,
    onChange: onSchemeChange,
  })
  const ink = autoScheme && inkBearer ? lit : scheme
  const textSize = size ?? "default"
  const stackedLabel =
    labelPlacement === "bottom" && (textSize === "default" || textSize === "sm")
  const classes = cn(
    buttonVariants({ material, scheme: ink, shape, size, tone: resolvedTone, variant: resolvedVariant }),
    !glass && "shadow-(--button-shadow)",
    stackedLabel && "h-auto min-w-0 flex-col gap-1 py-2",
    className,
  )
  if (asChild) {
    return <Slot className={classes} data-label-placement={labelPlacement === "bottom" ? "bottom" : undefined} data-scheme={inkBearer && ink ? ink : undefined} data-slot="button" ref={setRef} {...props} />
  }
  return <button className={classes} data-label-placement={labelPlacement === "bottom" ? "bottom" : undefined} data-scheme={inkBearer && ink ? ink : undefined} data-slot="button" ref={setRef} {...props} />
}

export function ButtonBadge({ className, ...props }: BadgeProps) {
  return (
    <Badge
      variant="count"
      className={cn(
        "absolute top-0 right-0 z-[var(--z-local-raised,1)] translate-x-1/4 -translate-y-1/4",
        className,
      )}
      data-slot="button-badge"
      {...props}
    />
  )
}

export { buttonVariants }
