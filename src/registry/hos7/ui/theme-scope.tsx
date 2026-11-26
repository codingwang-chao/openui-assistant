import type { ComponentProps } from "react"

import { isDevelopment } from "../lib/dev"
import {
  ThemeScopeProvider,
  themeVarsStyle,
  type ThemeVars,
} from "../lib/theme-scope"
import { cn } from "../lib/utils"

export interface ThemeScopeVars {
  "--accent"?: string
  "--accent-foreground"?: string
  "--chart-accent"?: string
  "--tab-bar-inactive-icon-override"?: string
  "--tab-bar-inactive-label-override"?: string
  "--canvas"?: string
  "--background"?: string
  "--font-display"?: string
  "--font-display-latin"?: string
  "--font-display-cjk"?: string
}

const THEME_SCOPE_KEYS: ReadonlySet<string> = new Set(Object.keys({
  "--accent": null,
  "--accent-foreground": null,
  "--chart-accent": null,
  "--tab-bar-inactive-icon-override": null,
  "--tab-bar-inactive-label-override": null,
  "--canvas": null,
  "--background": null,
  "--font-display": null,
  "--font-display-latin": null,
  "--font-display-cjk": null,
} satisfies Record<keyof ThemeScopeVars, null>))

const THEME_SCOPE_COLOR_KEYS: ReadonlySet<string> = new Set([
  "--accent",
  "--accent-foreground",
  "--chart-accent",
  "--tab-bar-inactive-icon-override",
  "--tab-bar-inactive-label-override",
  "--canvas",
  "--background",
] satisfies (keyof ThemeScopeVars)[])

let colorProbe: HTMLElement | null = null

function isModeAwareOrDeferred(value: string): boolean {
  const v = value.trim().toLowerCase()
  if (v === "currentcolor") return true
  if (v.startsWith("light-dark(") || v.startsWith("var(")) return true
  if (v.startsWith("color-mix(")) {
    const operands = v.slice("color-mix(".length)
    return operands.includes("var(") || operands.includes("light-dark(")
  }
  return false
}

function parsesAsColor(value: string): boolean {
  if (isModeAwareOrDeferred(value)) {
    return true
  }
  if (value.trim().toLowerCase().startsWith("color-mix(")) return true
  if (typeof document === "undefined") return true
  let probed = value
  for (let i = 0; i < 4 && probed.includes("var("); i += 1) {
    probed = probed.replace(/var\([^()]*\)/gi, "rgb(0 0 0)")
  }
  if (typeof CSS !== "undefined" && typeof CSS.supports === "function") {
    return CSS.supports("color", probed)
  }
  colorProbe ??= document.createElement("span")
  colorProbe.style.color = ""
  colorProbe.style.color = probed
  return colorProbe.style.color !== ""
}

export interface ThemeScopeProps extends ComponentProps<"div"> {
  vars?: ThemeScopeVars
}

export function ThemeScope({ className, style, vars, ...props }: ThemeScopeProps) {
  const scoped: ThemeVars = {}
  for (const [key, value] of Object.entries(vars ?? {})) {
    if (!THEME_SCOPE_KEYS.has(key)) {
      if (isDevelopment()) {
        console.error(
          `[ThemeScope] "${key}" is not on the theme-scope whitelist. The scope re-keys the ` +
            "accent family, the ambience background, and the display face — see ThemeScopeVars. " +
            "Anything else belongs to a preset (page-wide, both modes derived) or the component " +
            "that owns the variable.",
        )
      }
      continue
    }
    if (value !== undefined && value !== "") {
      if (isDevelopment() && THEME_SCOPE_COLOR_KEYS.has(key) && !isModeAwareOrDeferred(value)) {
        if (!parsesAsColor(value)) {
          console.error(
            `[ThemeScope] "${key}" got "${value}", which does not parse as a CSS colour — the ` +
              "cascade will ignore it. The value is passed through as written, but a subtree " +
              "recolour belongs to the skin pipeline: run the seed through `ds.py skin` (or the " +
              "preset generator), which derives both modes and gate-checks contrast, instead of " +
              "hand-writing colour values into a scope.",
          )
        } else {
          console.error(
            `[ThemeScope] "${key}" got "${value}", a single-mode colour literal painted ` +
              "directly onto a scope — it has no derived dark-mode answer and its contrast " +
              "was never gate-checked. Subtree and page recolours come from the dual-mode AA " +
              "pipeline: run the seed through `ds.py skin` (or the preset generator), which " +
              "derives both modes and gate-checks contrast, and consume the registered result " +
              "here — or spell a forked value as `light-dark(light, dark)`. The value is " +
              "passed through as written.",
          )
        }
      }
      scoped[key] = value
    }
  }

  return (
    <ThemeScopeProvider value={scoped}>
      <div
        className={cn("contents", className)}
        data-slot="theme-scope"
        style={{ ...themeVarsStyle(scoped), ...style }}
        {...props}
      />
    </ThemeScopeProvider>
  )
}
