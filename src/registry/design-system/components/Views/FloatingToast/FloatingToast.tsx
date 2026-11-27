import * as React from "react"

import { cn } from "@/registry/design-system/lib/utils"

import { floatingToastTransparencies } from "./floating-toast.constants"
import "./floating-toast.css"

export type FloatingToastTransparency =
  (typeof floatingToastTransparencies)[number]

export interface FloatingToastProps
  extends React.HTMLAttributes<HTMLDivElement> {
  内容?: string
  通透度?: FloatingToastTransparency
}

export function FloatingToast({
  内容 = "Toast content",
  通透度 = "标准",
  className,
  ...props
}: FloatingToastProps) {
  return (
    <div
      aria-live="polite"
      className={cn(
        "hm-floating-toast",
        "hm-material-style-layer-floating-thick-effect-1",
        className,
      )}
      data-transparency={通透度}
      role="status"
      {...props}
    >
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-3" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-4" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-5" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-6" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-7" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-8" />
      <span className="hm-floating-toast__label">{内容}</span>
    </div>
  )
}
