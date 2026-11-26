import { useRef, type ComponentProps, type RefObject } from "react"
import { motion } from "framer-motion"

import { useScrollIndicator } from "../hooks/use-scroll-indicator"
import { cn } from "../lib/utils"

export interface ScrollBarProps extends ComponentProps<"div"> {
  containerRef: RefObject<HTMLElement | null>
}

export function ScrollBar({ containerRef, className, ...props }: ScrollBarProps) {
  const { thumbHeight, thumbY, visible, scrollable } = useScrollIndicator(containerRef)

  if (!scrollable) return null

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 right-1 w-1",
        "opacity-0 transition-opacity duration-[calc(var(--motion-duration-fast)*var(--motion-scale))] ease-(--motion-ease-out) data-[visible=true]:opacity-100",
        className,
      )}
      data-slot="scroll-bar"
      data-visible={visible ? "true" : "false"}
      {...props}
    >
      <motion.div
        className="w-1 rounded-full bg-(--harmony-comp-foreground-primary) opacity-40"
        data-slot="scroll-bar-thumb"
        style={{ height: thumbHeight, y: thumbY }}
      />
    </div>
  )
}

export interface ScrollAreaProps extends ComponentProps<"div"> {
  maxHeight?: number | string
}

export function ScrollArea({
  className,
  children,
  maxHeight,
  style,
  ...props
}: ScrollAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  return (
    <div
      className={cn("scroll-area relative overflow-y-auto overflow-x-hidden overscroll-contain", className)}
      data-slot="scroll-bar-area"
      ref={containerRef}
      style={{ maxHeight, ...style }}
      tabIndex={0}
      {...props}
    >
      {children}
      <ScrollBar containerRef={containerRef} />
    </div>
  )
}
