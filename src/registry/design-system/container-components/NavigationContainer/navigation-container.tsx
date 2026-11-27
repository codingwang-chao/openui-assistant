import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react"

import { cn } from "@/registry/design-system/lib/utils"

type NavigationContainerOwnProps<T extends ElementType> = {
  as?: T
  children?: ReactNode
  className?: string
  "data-slot"?: string
}

export type NavigationContainerProps<T extends ElementType = "div"> =
  NavigationContainerOwnProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof NavigationContainerOwnProps<T>>

function NavigationContainer<T extends ElementType = "div">({
  as,
  children,
  className,
  "data-slot": dataSlot = "navigation-container",
  ...props
}: NavigationContainerProps<T>) {
  const Component = as ?? "div"

  return (
    <Component className={cn(className)} data-slot={dataSlot} {...props}>
      {children}
    </Component>
  )
}

export { NavigationContainer }
