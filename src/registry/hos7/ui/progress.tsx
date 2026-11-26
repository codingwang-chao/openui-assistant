import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"

import { cn } from "../lib/utils"

const progressVariants = cva("relative", {
  variants: {
    variant: {
      default: "flex h-[24px] w-full items-center",
      capsule:
        "inline-flex h-[28px] min-w-[72px] items-center justify-center rounded-[var(--radius-14)] border border-accent bg-muted px-2 py-1 text-center font-sans text-[length:var(--text-sm)] leading-[var(--leading-19)] font-medium tracking-normal text-foreground",
      segmented: "flex h-[24px] w-full items-center gap-1",
    },
  },
  defaultVariants: { variant: "default" },
})

const defaultFormat = (value: number, max: number): string => `${Math.round((value / max) * 100)}%`

type ProgressBaseProps = Omit<ComponentProps<"div">, "children"> & {
  value?: number
  max?: number
  buffer?: number
  format?: (value: number, max: number) => string
  surface?: "media"
}

export type ProgressProps =
  | (ProgressBaseProps & { variant?: "default" | "capsule"; count?: never } & VariantProps<typeof progressVariants>)
  | (ProgressBaseProps & { variant: "segmented"; count?: number })

function clamp(value: number, max: number): number {
  return Math.min(Math.max(value, 0), max)
}

function fillTransform(value: number, max: number): string {
  return `translateX(-${(1 - value / max) * 100}%)`
}

export function Progress({
  className,
  value,
  max = 100,
  buffer,
  variant = "default",
  format = defaultFormat,
  count = 5,
  surface,
  ...props
}: ProgressProps) {
  const indeterminate = value === undefined
  const current = indeterminate ? 0 : clamp(value, max)
  const text = indeterminate ? undefined : format(current, max)

  const aria = {
    role: "progressbar" as const,
    "aria-valuemin": 0,
    "aria-valuemax": max,
    "aria-valuenow": indeterminate ? undefined : current,
    "aria-valuetext": text,
  }

  if (variant === "segmented") {
    const filled = indeterminate ? 0 : Math.round((current / max) * count)
    return (
      <div
        {...aria}
        className={cn(progressVariants({ variant }), className)}
        data-on-media={surface === "media" ? "" : undefined}
        data-slot="progress"
        data-variant="segmented"
        {...props}
      >
        {Array.from({ length: count }, (_, index) => (
          <span
            className={cn(
              "h-[2px] flex-1 rounded-[var(--radius-4)]",
              index < filled
                ? surface === "media"
                  ? "bg-[var(--on-media-foreground)]"
                  : "bg-primary"
                : surface === "media"
                  ? "bg-[var(--on-media-scrim)]"
                  : "bg-secondary",
            )}
            data-slot="progress-segment"
            data-state={index < filled ? "filled" : "empty"}
            key={index}
          />
        ))}
      </div>
    )
  }

  const indicator = (
    <div
      className={cn(
        "absolute left-0 top-0 h-full rounded-[var(--radius-2)]",
        variant === "capsule"
          ? "bg-accent"
          : surface === "media"
            ? "bg-[var(--on-media-foreground)]"
            : "bg-primary",
        indeterminate ? "w-2/5 animate-progress-indeterminate" : "w-full",
        !indeterminate &&
          "transition-transform duration-[calc(var(--motion-duration-normal)*var(--motion-scale))] ease-(--motion-ease-standard)",
      )}
      data-slot="progress-indicator"
      style={indeterminate ? undefined : { transform: fillTransform(current, max) }}
    />
  )

  const bufferLayer =
    buffer === undefined ? null : (
      <div
        className="absolute left-0 top-0 h-full w-full rounded-[var(--radius-2)] bg-accent transition-transform duration-[calc(var(--motion-duration-normal)*var(--motion-scale))] ease-(--motion-ease-standard)"
        data-slot="progress-buffer"
        style={{ transform: fillTransform(clamp(buffer, max), max) }}
      />
    )

  if (variant === "capsule") {
    return (
      <div
        {...aria}
        className={cn(progressVariants({ variant }), className)}
        data-slot="progress"
        data-variant="capsule"
        {...props}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-1 rounded-[var(--radius-999)] border-2 border-ring opacity-0 [[data-slot=progress]:focus-visible_&]:opacity-100"
        />
        <div
          className="absolute inset-0 overflow-hidden rounded-[var(--radius-14)]"
          data-slot="progress-track"
        >
          {bufferLayer}
          {indicator}
        </div>
        {text === undefined ? null : (
          <span className="relative tabular-nums" data-slot="progress-value">
            {text}
          </span>
        )}
      </div>
    )
  }

  return (
    <div
      {...aria}
      className={cn(progressVariants({ variant }), className)}
      data-on-media={surface === "media" ? "" : undefined}
      data-slot="progress"
      data-variant="default"
      {...props}
    >
      <div
        className={cn(
          "relative h-[4px] w-full overflow-hidden rounded-[var(--radius-2)]",
          surface === "media" ? "bg-[var(--on-media-scrim)]" : "bg-secondary",
        )}
        data-slot="progress-track"
      >
        {bufferLayer}
        {indicator}
      </div>
    </div>
  )
}

export function ProgressLabel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "min-w-0 flex-1 truncate text-[length:var(--text-sm)] leading-[var(--leading-19)] text-muted-foreground",
        className,
      )}
      data-slot="progress-label"
      {...props}
    />
  )
}

export function ProgressValue({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "ms-auto shrink-0 whitespace-nowrap text-[length:var(--text-sm)] leading-[var(--leading-19)] font-medium tabular-nums text-foreground",
        className,
      )}
      data-slot="progress-value"
      {...props}
    />
  )
}

export { progressVariants }
