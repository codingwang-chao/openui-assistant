import type { HTMLAttributes } from "react"

import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./aibottombar.css"

const colorModes = ["Light", "Dark", "Transparent"] as const
type ColorMode = (typeof colorModes)[number]

interface AibottombarProps extends HTMLAttributes<HTMLDivElement> {
  "Color Mode"?: ColorMode
}

function Aibottombar({
  "Color Mode": colorMode = "Light",
  className,
  ...props
}: AibottombarProps) {
  return (
    <div
      className={cn(
        "hm-aibottombar",
        `hm-aibottombar--${colorMode.toLowerCase()}`,
        c2dClass("Aibottombar", { "Color Mode": colorMode }),
        className,
      )}
      data-color-mode={colorMode}
      {...props}
    >
      <div className="hm-aibottombar__pill" aria-hidden="true" />
    </div>
  )
}

export { Aibottombar, colorModes }
export type { AibottombarProps, ColorMode }
