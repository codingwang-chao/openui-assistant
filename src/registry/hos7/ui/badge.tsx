import { cva } from "class-variance-authority"
import type { ComponentProps, ReactNode } from "react"

import { isDevelopment } from "../lib/dev"
import { cn } from "../lib/utils"

export type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "link"
  | "count"

const DEFAULT_VARIANT: BadgeVariant = "default"

const badgeVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center",
    "bg-destructive text-destructive-foreground",
    "text-[length:var(--text-3xs)] leading-[var(--leading-14)] font-normal tabular-nums",
  ].join(" "),
  {
    variants: {
      shape: {
        dot: "size-[6px] rounded-[var(--radius-100)]",
        circle: "size-[16px] rounded-[var(--radius-100)]",
        capsule: "h-[16px] rounded-[var(--radius-100)] px-1.5",
        block: "h-[16px] rounded-[var(--radius-8)] px-1.5 py-[1px]",
        none: "",
      },
      withIcon: {
        true: "gap-0.5 [&_[data-slot=icon]]:size-[12px]! [&_[data-slot=icon]]:text-[12px]!",
      },
      surface: {
        media:
          "bg-(--on-media-scrim) text-(--on-media-foreground) rounded-[var(--radius-6)_var(--radius-2)_var(--radius-6)_var(--radius-2)]",
        vip: "bg-(--harmony-music-vip-bg) text-(--harmony-music-vip-text)",
        "brand-soft": "bg-(--harmony-comp-emphasize-tertiary) text-(--harmony-interactive-active)",
      },
      variant: {
        count: "",
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        destructive: "bg-destructive/10 text-foreground",
        outline: "border-border bg-transparent text-foreground",
        ghost: "bg-transparent text-foreground",
        link: "bg-transparent text-foreground underline underline-offset-4",
      },
    },
    compoundVariants: [
      {
        variant: ["default", "secondary", "destructive", "outline", "ghost", "link"],
        class:
          "w-fit gap-1 overflow-hidden rounded-[var(--radius-100)] border border-transparent px-2 py-0.5 text-[length:var(--text-2xs)] leading-[var(--leading-16)] font-medium whitespace-nowrap normal-nums",
      },
      {
        variant: "outline",
        class: "border-border",
      },
    ],
    defaultVariants: { shape: "none", variant: DEFAULT_VARIANT },
  }
)

function textContent(children: ReactNode, max?: number): string | null {
  if (
    children === undefined ||
    children === null ||
    children === "" ||
    typeof children === "boolean"
  ) {
    return null
  }
  if (max !== undefined && typeof children === "number" && children > max) return `${max}+`
  return String(children)
}

function shapeOf(text: string | null, hasIcon: boolean): "dot" | "circle" | "capsule" | "block" {
  if (hasIcon) return text === null ? "circle" : "block"
  if (text === null) return "dot"
  if (text.length <= 1) return "circle"
  if (text.length === 2) return "capsule"
  return "block"
}

export interface BadgeProps
  extends Omit<ComponentProps<"span">, "children"> {
  variant?: BadgeVariant
  children?: ReactNode
  max?: number
  label?: string
  surface?: "media" | "vip" | "brand-soft"
  icon?: ReactNode
}

export function Badge({ children, className, icon, label, max, surface, variant, ...props }: BadgeProps) {
  const resolvedVariant = variant ?? DEFAULT_VARIANT
  const isCount = resolvedVariant === "count"

  if (isDevelopment()) {
    if (!isCount && typeof children === "number") {
      console.error(
        "[Badge] a numeric child on a text variant renders as a text label. " +
          'For a count marker pass variant="count".',
      )
    }
    if (
      !isCount &&
      (surface !== undefined || max !== undefined || label !== undefined || icon !== undefined)
    ) {
      console.error(
        "[Badge] `surface`, `max`, `label` and `icon` are count-variant properties " +
          "and are ignored on a text variant.",
      )
    }
    if (!isCount && (children === undefined || children === null || children === "")) {
      console.error(
        "[Badge] the default variant is a text label but no children were given. " +
          'A dot or count marker needs variant="count".',
      )
    }
  }

  if (!isCount) {
    return (
      <span
        className={cn(badgeVariants({ shape: "none", variant: resolvedVariant }), className)}
        data-slot="badge"
        data-variant={resolvedVariant}
        {...props}
      >
        {children}
      </span>
    )
  }

  if (
    isDevelopment() &&
    children !== undefined &&
    children !== null &&
    typeof children !== "boolean" &&
    typeof children !== "string" &&
    typeof children !== "number"
  ) {
    console.error(
      "[Badge] children must be text or a number — the shape is derived from its length, and " +
        "an element renders as \"[object Object]\". Pass a glyph through the `icon` slot instead.",
    )
  }
  const text = textContent(children, max)
  const hasIcon = icon !== null && icon !== undefined && icon !== false
  const shape = shapeOf(text, hasIcon)
  const unlabelled = label === undefined && text === null && !hasIcon
  return (
    <span
      aria-hidden={unlabelled ? true : undefined}
      className={cn(
        badgeVariants({ shape, surface, variant: "count", withIcon: hasIcon || undefined }),
        className,
      )}
      data-shape={shape}
      data-slot="badge"
      data-surface={surface}
      data-variant="count"
      {...props}
    >
      {label !== undefined ? <span className="sr-only">{label}</span> : null}
      {hasIcon ? (
        <span aria-hidden className="inline-flex shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      {text !== null ? (
        <span aria-hidden={label !== undefined ? true : undefined}>{text}</span>
      ) : null}
    </span>
  )
}

export { badgeVariants }
