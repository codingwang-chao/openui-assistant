import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps, CSSProperties } from "react"

import { isDevelopment } from "../lib/dev"
import {
  incompatibleListMediaSize,
  useListMediaSlot,
} from "../lib/list-media-context"
import { cn } from "../lib/utils"

const SWATCH_COUNT = 11

export type IconTileSwatch = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11

function swatchFill(swatch: IconTileSwatch): string {
  return `color-mix(in srgb, var(--chart-${swatch}) 30%, var(--background))`
}

const iconTileVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center text-foreground",
    "bg-muted",
  ].join(" "),
  {
    variants: {
      size: {
        xs: "size-[24px] [&>[data-slot=icon]]:size-[16px]! [&>[data-slot=icon]]:text-[16px]!",
        sm: "size-[32px] [&>[data-slot=icon]]:size-[20px]! [&>[data-slot=icon]]:text-[20px]!",
        default:
          "size-[48px] [&>[data-slot=icon]]:size-[28px]! [&>[data-slot=icon]]:text-[28px]!",
        lg: "size-[64px] [&>[data-slot=icon]]:size-[40px]! [&>[data-slot=icon]]:text-[40px]!",
        xl: "size-[80px] [&>[data-slot=icon]]:size-[48px]! [&>[data-slot=icon]]:text-[48px]!",
      },
      shape: {
        square: "",
        circle: "",
      },
    },
    compoundVariants: [
      { size: "xs", shape: "square", class: "rounded-[var(--radius-7)]" },
      { size: "sm", shape: "square", class: "rounded-[var(--radius-9)]" },
      { size: "default", shape: "square", class: "rounded-[var(--radius-14)]" },
      { size: "lg", shape: "square", class: "rounded-[var(--radius-18)]" },
      { size: "xl", shape: "square", class: "rounded-[var(--radius-24)]" },
      { shape: "circle", class: "rounded-full" },
    ],
    defaultVariants: { size: "default", shape: "square" },
  }
)

export interface IconTileProps
  extends Omit<ComponentProps<"div">, "size">,
    VariantProps<typeof iconTileVariants> {
  swatch?: IconTileSwatch
  iconTint?: IconTileSwatch
}

export function IconTile({
  className,
  size,
  shape,
  iconTint,
  style,
  swatch,
  ...props
}: IconTileProps) {
  const mediaSlot = useListMediaSlot()
  const resolvedSize = size ?? (mediaSlot === "default" ? "xs" : undefined)
  if (
    isDevelopment() &&
    incompatibleListMediaSize("IconTile", mediaSlot, size === undefined ? undefined : String(size)) === true
  ) {
    console.error(
      `[IconTile] size="${size}" does not fit a ListItemMedia variant="${mediaSlot}" slot ` +
        `(allowed: xs). Use an explicit compatible size, omit size to take the slot default, ` +
        `or use variant="auto" when the media brings its own geometry.`,
    )
  }
  for (const [name, value] of [
    ["swatch", swatch],
    ["iconTint", iconTint],
  ] as const) {
    if (value !== undefined && (value < 1 || value > SWATCH_COUNT)) {
      throw new Error(`[IconTile] ${name} must be 1..${SWATCH_COUNT}, got ${value}`)
    }
  }
  const tileStyle: CSSProperties | undefined = {
    ...(swatch !== undefined ? { background: swatchFill(swatch) } : {}),
    ...(iconTint !== undefined ? { color: `var(--chart-${iconTint})` } : {}),
    ...style,
  }
  return (
    <div
      className={cn(iconTileVariants({ size: resolvedSize, shape }), className)}
      data-slot="icon-tile"
      style={tileStyle}
      {...props}
    />
  )
}

export { iconTileVariants }
