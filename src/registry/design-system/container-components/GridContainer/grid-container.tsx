import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react"

import { cn } from "@/registry/design-system/lib/utils"

type GridContainerOwnProps<T extends ElementType> = {
  as?: T
  children?: ReactNode
  className?: string
  "data-slot"?: string
}

export type GridContainerProps<T extends ElementType = "div"> =
  GridContainerOwnProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof GridContainerOwnProps<T>>

function GridContainer<T extends ElementType = "div">({
  as,
  children,
  className,
  "data-slot": dataSlot = "grid-container",
  ...props
}: GridContainerProps<T>) {
  const Component = as ?? "div"

  return (
    <Component className={cn(className)} data-slot={dataSlot} {...props}>
      {children}
    </Component>
  )
}

export { GridContainer }
