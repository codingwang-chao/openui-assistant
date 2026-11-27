import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react"

import { cn } from "@/registry/design-system/lib/utils"

type WaterfallContainerOwnProps<T extends ElementType> = {
  as?: T
  children?: ReactNode
  className?: string
  "data-slot"?: string
}

export type WaterfallContainerProps<T extends ElementType = "div"> =
  WaterfallContainerOwnProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof WaterfallContainerOwnProps<T>>

function WaterfallContainer<T extends ElementType = "div">({
  as,
  children,
  className,
  "data-slot": dataSlot = "waterfall-container",
  ...props
}: WaterfallContainerProps<T>) {
  const Component = as ?? "div"

  return (
    <Component className={cn(className)} data-slot={dataSlot} {...props}>
      {children}
    </Component>
  )
}

export { WaterfallContainer }
