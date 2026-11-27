import type { HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./hmsymbol-icon.css"

import { hmSymbolGlyphs, type HMSymbolIconName } from "./hmsymbol-icon.constants"

export type HMSymbolIconProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  name: HMSymbolIconName | string
  size?: number | string
  title?: string
  decorative?: boolean
}

export function HMSymbolIcon({
  className,
  decorative = true,
  name,
  size = 24,
  style,
  title,
  ...props
}: HMSymbolIconProps) {
  const glyph = resolveHMSymbolGlyph(name)

  return (
    <span
      aria-hidden={decorative ? "true" : undefined}
      aria-label={decorative ? undefined : title}
      className={cn("hm-symbol-icon", className)}
      role={decorative ? undefined : "img"}
      style={{
        fontSize: typeof size === "number" ? `${size}px` : size,
        width: typeof size === "number" ? `${size}px` : size,
        height: typeof size === "number" ? `${size}px` : size,
        ...style,
      }}
      title={title}
      {...props}
    >
      {glyph}
    </span>
  )
}

function resolveHMSymbolGlyph(name: HMSymbolIconName | string) {
  if (name in hmSymbolGlyphs) {
    return hmSymbolGlyphs[name as HMSymbolIconName]
  }

  const escapedCodepoint = /^\\u\{([0-9a-fA-F]+)\}$/.exec(name)
  if (escapedCodepoint) {
    return String.fromCodePoint(Number.parseInt(escapedCodepoint[1], 16))
  }

  return name
}
