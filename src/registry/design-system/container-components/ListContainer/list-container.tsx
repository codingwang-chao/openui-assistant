import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react"

import { cn } from "@/registry/design-system/lib/utils"

type ListContainerOwnProps<T extends ElementType> = {
  as?: T
  children?: ReactNode
  className?: string
  "data-slot"?: string
}

export type ListContainerProps<T extends ElementType = "div"> =
  ListContainerOwnProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof ListContainerOwnProps<T>>

function ListContainer<T extends ElementType = "div">({
  as,
  children,
  className,
  "data-slot": dataSlot = "list-container",
  ...props
}: ListContainerProps<T>) {
  const Component = as ?? "div"

  return (
    <Component className={cn(className)} data-slot={dataSlot} {...props}>
      {children}
    </Component>
  )
}

export { ListContainer }
