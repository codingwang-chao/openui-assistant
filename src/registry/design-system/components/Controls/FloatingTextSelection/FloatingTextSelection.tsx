import type { ComponentPropsWithoutRef } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./floating-text-selection.css"
import {
  floatingTextSelectionLabels,
  type FloatingTextSelection语言,
  type FloatingTextSelection通透度,
} from "./floating-text-selection.constants"

const floatingThickLayerClassNames = [
  "hm-material-style-layer-floating-thick-fill-1",
  "hm-material-style-layer-floating-thick-fill-2",
  "hm-material-style-layer-floating-thick-effect-2",
  "hm-material-style-layer-floating-thick-effect-3",
  "hm-material-style-layer-floating-thick-effect-4",
  "hm-material-style-layer-floating-thick-effect-5",
  "hm-material-style-layer-floating-thick-effect-6",
  "hm-material-style-layer-floating-thick-effect-7",
  "hm-material-style-layer-floating-thick-effect-8",
] as const

export interface FloatingTextSelectionProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  语言?: FloatingTextSelection语言
  通透度?: FloatingTextSelection通透度
  labels?: readonly string[]
  onAction?: (label: string, index: number) => void
}

function FloatingTextSelection({
  语言 = "中文",
  通透度 = "标准",
  labels,
  onAction,
  className,
  ...props
}: FloatingTextSelectionProps) {
  const resolvedLabels = labels ?? floatingTextSelectionLabels[语言]
  const useFloatingThickLayers = 通透度 === "标准"

  return (
    <div
      className={cn(
        "hm-floating-text-selection",
        useFloatingThickLayers && "hm-material-style-layer-floating-thick-effect-1",
        c2dClass("FloatingTextSelection", { 语言, 通透度 }),
        className,
      )}
      data-language={语言}
      data-opacity={通透度}
      role="toolbar"
      aria-label="Text selection actions"
      {...props}
    >
      {useFloatingThickLayers
        ? floatingThickLayerClassNames.map((layerClassName) => (
            <span
              aria-hidden="true"
              className={cn("hm-material-style-layer", layerClassName)}
              key={layerClassName}
            />
          ))
        : null}
      <div className="hm-floating-text-selection__content">
        <div className="hm-floating-text-selection__actions">
          {resolvedLabels.map((label, index) => (
            <button
              className="hm-floating-text-selection__action"
              key={`${语言}-${label}-${index}`}
              onClick={() => onAction?.(label, index)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
        <button
          className="hm-floating-text-selection__more"
          type="button"
          aria-label={语言 === "中文" ? "更多" : "More"}
        >
          <HMSymbolIcon name="dot_grid_2x2" size={19.2} aria-hidden />
        </button>
      </div>
    </div>
  )
}

export { FloatingTextSelection }
export type { FloatingTextSelection语言, FloatingTextSelection通透度 }
