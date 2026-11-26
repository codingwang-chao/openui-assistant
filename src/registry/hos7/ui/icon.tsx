import type { ComponentProps, CSSProperties } from "react"
import { useContext } from "react"

import { isDevelopment } from "../lib/dev"
import {
  IconFamilyContext,
  type IconWeight,
} from "../lib/icon-family"
import { HAS_FILL, ICON_GLYPHS, type FilledIconName, type IconName } from "../lib/icon-names"
import { cn } from "../lib/utils"

type IconBaseProps = Omit<ComponentProps<"span">, "children"> & {
  size?: number | string
  label?: string
  weight?: IconWeight
}

export type IconProps = IconBaseProps &
  (
    | { name: FilledIconName; filled?: boolean }
    | { name: Exclude<IconName, FilledIconName>; filled?: never }
  )

export function Icon({ className, filled, label, name, size = 24, style, weight, ...props }: IconProps) {
  const family = useContext(IconFamilyContext)
  if (family !== null) {
    const { "data-slot": dataSlot } = props as { "data-slot"?: string }
    const node = family.render({
      name,
      filled,
      label,
      size,
      weight,
      className,
      style,
      dataSlot,
    })
    if (node !== null && node !== false) return node
    if (isDevelopment()) {
      console.error(
        `[Icon] family "${family.id}" has no glyph for "${filled ? `${name}_fill` : name}" — rendered blank.`
      )
    }
    return (
      <span
        aria-hidden={label === undefined ? true : undefined}
        aria-label={label}
        data-slot="icon"
        role={label === undefined ? undefined : "img"}
        style={{ fontSize: size, width: size, height: size }}
      />
    )
  }

  const glyphName = filled ? `${name}_fill` : name
  const glyph = ICON_GLYPHS[glyphName as IconName]

  if (glyph === undefined && isDevelopment()) {
    console.error(
      `[Icon] "${glyphName}" is not in the HM Symbol subset — rendered blank.` +
        (filled && !HAS_FILL.has(name) ? ` "${name}" has no filled variant.` : "")
    )
  }

  return (
    <span
      aria-hidden={label === undefined ? true : undefined}
      aria-label={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-['HM_Symbol'] leading-none select-none",
        "[font-weight:var(--seed-icon-weight)]",
        className
      )}
      data-slot="icon"
      role={label === undefined ? undefined : "img"}
      style={withWeight(size, weight, style)}
      {...props}
    >
      {glyph}
    </span>
  )
}

function withWeight(
  size: number | string,
  weight: IconWeight | undefined,
  style: CSSProperties | undefined
): CSSProperties {
  if (weight === undefined) return { fontSize: size, width: size, height: size, ...style }
  return {
    fontSize: size,
    width: size,
    height: size,
    fontWeight: `var(--font-weight-${weight})`,
    ...style,
  }
}
