import { cva, type VariantProps } from "class-variance-authority"
import { Children, isValidElement, type ComponentProps, type CSSProperties, type ReactNode } from "react"

import { Slot } from "../lib/as-child"
import type { ImageRatio } from "../lib/image-ratio"
import { cn } from "../lib/utils"

const cardVariants = cva(
  [
    "flex w-full flex-col",
    "bg-card text-card-foreground",
    "border-[length:var(--card-border-width)]",
    "border-[color:var(--card-border-color,var(--border))]",
    "shadow-(--card-shadow)",
    "[&:has(>[data-slot=list]>[data-slot=list-item][data-interactive])>[data-slot=list]]:p-1",
    "[&:has(>[data-slot=list]>[data-slot=list-item][data-interactive])]:[--hos7-row-wash-radius:calc(var(--hos7-surface-radius)-var(--spacing))]",
    "[&:has(>[data-slot=list]>[data-slot=swipe-action]_[data-slot=list-item][data-interactive])>[data-slot=list]]:p-1",
    "[&:has(>[data-slot=list]>[data-slot=swipe-action]_[data-slot=list-item][data-interactive])]:[--hos7-row-wash-radius:calc(var(--hos7-surface-radius)-var(--spacing))]",
  ].join(" "),
  {
    variants: {
      radius: {
        sm: "rounded-[var(--radius-12)] [--hos7-surface-radius:var(--radius-12)]",
        md: "rounded-[var(--radius-16)] [--hos7-surface-radius:var(--radius-16)]",
        default: "rounded-[var(--radius-20)] [--hos7-surface-radius:var(--radius-20)]",
        lg: "rounded-[var(--radius-28)] [--hos7-surface-radius:var(--radius-28)]",
        xl: "rounded-[var(--radius-32)] [--hos7-surface-radius:var(--radius-32)]",
      },
      size: {
        xs: "min-h-[56px]",
        sm: "aspect-square min-h-[156px] max-w-[156px]",
        default: "min-h-[156px]",
        lg: "min-h-[328px]",
        xl: "min-h-[496px]",
      },
      variant: {
        default: "",
        brand: "bg-(--tone-brand-soft)",
        accent: "bg-(--tone-accent-soft)",
      },
    },
    defaultVariants: { radius: "default" },
  }
)

export interface CardProps
  extends ComponentProps<"div">,
    VariantProps<typeof cardVariants> {
  asChild?: boolean
}

export function Card({ asChild = false, className, size, radius, variant, style, children, ...props }: CardProps) {
  const Comp = asChild ? Slot : "div"
  const ownKids = Children.toArray(children)
  const slotChild = asChild ? ownKids[0] : undefined
  const partChildren =
    asChild && isValidElement<{ children?: ReactNode }>(slotChild)
      ? slotChild.props.children
      : children
  const hasMedia = Children.toArray(partChildren).some(
    (child) => isValidElement(child) && child.type === CardMedia,
  )
  const hasSideMedia = Children.toArray(partChildren).some(
    (child) =>
      isValidElement<{ placement?: string }>(child) &&
      child.type === CardMedia &&
      child.props.placement === "side",
  )
  const sideRows = Children.toArray(partChildren).filter(
    (child) =>
      !(
        isValidElement<{ placement?: string }>(child) &&
        child.type === CardMedia &&
        child.props.placement === "side"
      ),
  ).length
  return (
    <Comp
      className={cn(
        cardVariants({ size, radius, variant }),
        hasMedia &&
          "relative isolate overflow-hidden [&>:not([data-slot=card-media])]:relative [&>:not([data-slot=card-media])]:z-[var(--z-local-raised,1)]",
        hasSideMedia && [
          "grid grid-cols-[minmax(0,1fr)_minmax(--spacing(20),33.3333%)] items-stretch",
          "[&>:not([data-slot=card-media])]:col-start-1",
        ],
        className
      )}
      data-slot="card"
      style={
        hasSideMedia
          ? ({ "--hos7-card-side-rows": String(Math.max(sideRows, 1)), ...style } as CSSProperties)
          : style
      }
      {...(variant !== undefined && variant !== "default" ? { "data-variant": variant } : {})}
      {...(hasMedia ? { "data-media": "" } : {})}
      {...props}
    >
      {children}
    </Comp>
  )
}

export interface CardMediaProps extends ComponentProps<"div"> {
  placement?: "end" | "fill" | "top" | "side"
  decorative?: boolean
  ratio?: ImageRatio
  fit?: "cover" | "contain"
}

const TOP_DEFAULT_RATIO = "16/9" satisfies ImageRatio

export function CardMedia({
  placement = "end",
  decorative = true,
  ratio,
  fit = "cover",
  className,
  style,
  ...props
}: CardMediaProps) {
  const reservedRatio =
    placement === "top" ? (ratio === "fill" ? TOP_DEFAULT_RATIO : (ratio ?? TOP_DEFAULT_RATIO)) : undefined
  return (
    <div
      className={cn(
        placement !== "top" && "pointer-events-none",
        "[&_img]:block [&_svg]:block",
        fit === "contain" ? "[&_img]:object-contain" : "[&_img]:object-cover",
        placement === "end" && "absolute end-0 bottom-0 z-[var(--z-base,0)] max-w-[60%]",
        placement === "fill" && "absolute inset-0 z-[var(--z-base,0)] [&_img]:size-full [&_svg]:size-full",
        placement === "top" && "order-first w-full [&_img]:size-full [&_svg]:size-full",
        placement === "side" &&
          "col-start-2 w-full [grid-row:1/span_var(--hos7-card-side-rows,1)] [&_img]:size-full [&_img]:object-cover [&_svg]:size-full",
        className
      )}
      data-placement={placement}
      data-slot="card-media"
      aria-hidden={decorative ? true : undefined}
      style={reservedRatio ? { aspectRatio: reservedRatio, ...style } : style}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grid auto-rows-min grid-cols-[1fr] items-start gap-1 p-4",
        "pb-2",
        "[&:not(:first-child)]:pt-0",
        "has-[[data-slot=card-action]]:grid-cols-[1fr_auto]",
        "[&>[data-slot=card-action]]:col-start-2 [&>[data-slot=card-action]]:row-span-2 [&>[data-slot=card-action]]:row-start-1 [&>[data-slot=card-action]]:self-start",
        className
      )}
      data-slot="card-header"
      {...props}
    />
  )
}

export interface CardTitleProps extends ComponentProps<"h3"> {
  asChild?: boolean
  truncate?: boolean
}

export function CardTitle({
  asChild = false,
  className,
  truncate = true,
  ...props
}: CardTitleProps) {
  const Comp = asChild ? Slot : "h3"
  return (
    <Comp
      className={cn(
        truncate
          ? "truncate text-[length:var(--text-base)] leading-[var(--leading-24)] font-medium text-card-foreground font-(family-name:--font-title)"
          : "whitespace-normal break-words text-[length:var(--text-base)] leading-[var(--leading-24)] font-medium text-card-foreground font-(family-name:--font-title)",
        className
      )}
      data-slot="card-title"
      {...props}
    />
  )
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "line-clamp-2 text-[length:var(--text-sm)] leading-[var(--leading-20)] text-muted-foreground",
        className
      )}
      data-slot="card-description"
      {...props}
    />
  )
}

export function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "shrink-0",
        "[&_[data-slot=button]:has(>[data-slot=icon])]:size-[32px] [&_[data-slot=button]:has(>[data-slot=icon])]:min-w-0 [&_[data-slot=button]:has(>[data-slot=icon])]:rounded-[var(--radius-999)] [&_[data-slot=button]:has(>[data-slot=icon])]:p-0",
        className
      )}
      data-slot="card-action"
      {...props}
    />
  )
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("p-4 [&:not(:first-child)]:pt-0", className)}
      data-slot="card-content"
      {...props}
    />
  )
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex items-center gap-2 p-4 [&:not(:first-child)]:pt-0", className)}
      data-slot="card-footer"
      {...props}
    />
  )
}

export { cardVariants }
