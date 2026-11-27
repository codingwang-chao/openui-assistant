import type { HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"
import { StatusBar } from "@/registry/design-system/components/Publis/StatusBar"
import { Aibottombar } from "@/registry/design-system/components/Publis/Aibottombar"

import "./size.css"

const sizeTypes = ["Phone", "Tablet", "Foldable"] as const
type SizeType = (typeof sizeTypes)[number]

const landOptions = ["OFF", "ON"] as const
type Land = (typeof landOptions)[number]

interface SizeSharedProps extends HTMLAttributes<HTMLDivElement> {}

interface SizePhoneProps extends SizeSharedProps {
  Land?: Land
}

interface SizeTabletProps extends SizeSharedProps {
  Land?: Land
}

interface SizeFoldableProps extends SizeSharedProps {}

type SizeProps =
  | (SizePhoneProps & { 类型?: "Phone" })
  | (SizeTabletProps & { 类型: "Tablet" })
  | (SizeFoldableProps & { 类型: "Foldable" })

interface SizePrimitiveProps extends HTMLAttributes<HTMLDivElement> {
  variant: SizeType
  Land?: Land
}

function getSizeClasses(variant: SizeType, land: Land) {
  const isLandscape = land === "ON"

  switch (variant) {
    case "Phone":
      return cn(
        "hm-phone",
        isLandscape ? "hm-phone--landscape" : "hm-phone--portrait",
      )
    case "Tablet":
      return cn(
        "hm-tablet",
        isLandscape ? "hm-tablet--landscape" : "hm-tablet--portrait",
      )
    case "Foldable":
      return "hm-foldable"
  }
}

function getContentClass(variant: SizeType) {
  switch (variant) {
    case "Phone":
      return "hm-phone__content"
    case "Tablet":
      return "hm-tablet__content"
    case "Foldable":
      return "hm-foldable__content"
  }
}

function SizePrimitive({
  variant,
  Land: land = "OFF",
  className,
  ...props
}: SizePrimitiveProps) {
  return (
    <div
      className={cn(getSizeClasses(variant, land), className)}
      data-type={variant}
      data-land={variant !== "Foldable" ? land : undefined}
      {...props}
    >
      <StatusBar {...{ "Color Mode": "Light" }} />
      <div className={getContentClass(variant)} />
      <Aibottombar {...{ "Color Mode": "Light" }} />
    </div>
  )
}

function SizePhone({ Land = "OFF", ...props }: SizePhoneProps) {
  return <SizePrimitive variant="Phone" Land={Land} {...props} />
}

function SizeTablet({ Land = "OFF", ...props }: SizeTabletProps) {
  return <SizePrimitive variant="Tablet" Land={Land} {...props} />
}

function SizeFoldable(props: SizeFoldableProps) {
  return <SizePrimitive variant="Foldable" {...props} />
}

function Size({
  类型: type = "Phone",
  ...props
}: SizeProps) {
  switch (type) {
    case "Tablet":
      return <SizeTablet {...(props as SizeTabletProps)} />
    case "Foldable":
      return <SizeFoldable {...(props as SizeFoldableProps)} />
    case "Phone":
    default:
      return <SizePhone {...(props as SizePhoneProps)} />
  }
}

export { Size, SizePhone, SizeTablet, SizeFoldable, sizeTypes, landOptions }
export type {
  SizeProps,
  SizeType,
  Land,
  SizePhoneProps,
  SizeTabletProps,
  SizeFoldableProps,
}