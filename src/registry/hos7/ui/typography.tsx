import type { ComponentProps } from "react"

import { cn } from "../lib/utils"

export type UnorderedMarker = "disc" | "circle" | "square"
export type OrderedMarker =
  | "decimal"
  | "lower-alpha"
  | "upper-alpha"
  | "lower-roman"
  | "upper-roman"

export interface TypographyProps extends ComponentProps<"div"> {
  unorderedMarker?: UnorderedMarker
  orderedMarker?: OrderedMarker
}

export function Typography({
  className,
  unorderedMarker = "disc",
  orderedMarker = "decimal",
  ...props
}: TypographyProps) {
  return (
    <div
      className={cn(className)}
      data-slot="typography"
      data-unordered-marker={unorderedMarker}
      data-ordered-marker={orderedMarker}
      {...props}
    />
  )
}
