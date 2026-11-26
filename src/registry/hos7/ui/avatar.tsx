import { cva, type VariantProps } from "class-variance-authority"
import { useEffect, useState, type ComponentProps } from "react"

import { isDevelopment } from "../lib/dev"
import {
  incompatibleListMediaSize,
  useListMediaSlot,
} from "../lib/list-media-context"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import {
  isRemoteImageSrc,
  useImageSrcAllowed,
  warnRemoteImageBlocked,
  type ImageSrc,
  type RemoteImageSrc,
} from "./image"

const AVATAR_TIERS = {
  xs: 24,
  sm: 32,
  default: 40,
  lg: 48,
  xl: 56,
} as const

export type AvatarSize = keyof typeof AVATAR_TIERS

const avatarVariants = cva(
  [
    "relative inline-flex shrink-0 overflow-hidden bg-muted",
  ].join(" "),
  {
    variants: {
      size: {
        xs: "",
        sm: "",
        default: "",
        lg: "",
        xl: "",
      },
      shape: {
        circle: "rounded-full",
        square: "",
      },
    },
    compoundVariants: [
      { size: "xs", shape: "square", class: "rounded-[var(--radius-7)]" },
      { size: "sm", shape: "square", class: "rounded-[var(--radius-9)]" },
      { size: "default", shape: "square", class: "rounded-[var(--radius-12)]" },
      { size: "lg", shape: "square", class: "rounded-[var(--radius-14)]" },
      { size: "xl", shape: "square", class: "rounded-[var(--radius-16)]" },
    ],
    defaultVariants: { size: "default", shape: "circle" },
  }
)

export interface AvatarProps
  extends Omit<ComponentProps<"div">, "size">,
    VariantProps<typeof avatarVariants> {
  size?: AvatarSize
}

const FALLBACK_PALETTE = 11

function fallbackFill(name: string): string {
  let hash = 0
  for (const character of name) {
    hash = (hash * 31 + (character.codePointAt(0) ?? 0)) % 9973
  }
  const swatch = (hash % FALLBACK_PALETTE) + 1
  return `color-mix(in oklch, var(--chart-${swatch}) 22%, var(--background))`
}

export function Avatar({ className, shape, size, style, ...props }: AvatarProps) {
  const mediaSlot = useListMediaSlot()
  const resolvedSize =
    size ??
    (mediaSlot === "avatar"
      ? "default"
      : mediaSlot === "image"
        ? "lg"
        : undefined) ??
    "default"
  if (
    isDevelopment() &&
    incompatibleListMediaSize("Avatar", mediaSlot, size) === true
  ) {
    console.error(
      `[Avatar] size="${size}" does not fit a ListItemMedia variant="${mediaSlot}" slot ` +
        `(allowed: ${mediaSlot === "avatar" ? "default" : "lg"}). Use an explicit compatible ` +
        `size, omit size to take the slot default, or use variant="auto" when the media ` +
        `brings its own geometry.`,
    )
  }
  const edge = AVATAR_TIERS[resolvedSize]
  return (
    <div
      className={cn(avatarVariants({ size: resolvedSize, shape }), className)}
      data-slot="avatar"
      style={{ width: edge, height: edge, fontSize: Math.round(edge * 0.4), ...style }}
      {...props}
    />
  )
}

export interface AvatarImageProps extends Omit<ComponentProps<"img">, "alt" | "src"> {
  src: ImageSrc
  alt?: string
}

export function AvatarImage({ alt = "", className, src, ...props }: AvatarImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading")

  const remoteAllowed = useImageSrcAllowed()
  const remote = isRemoteImageSrc(src)
  const blocked = remote && !remoteAllowed
  const view = blocked ? "error" : status

  useEffect(() => {
    if (blocked) warnRemoteImageBlocked("AvatarImage", src)
  }, [blocked, src])

  return (
    <img
      {...props}
      alt={alt}
      className={cn(
        "absolute inset-0 size-full object-cover",
        view !== "loaded" && "hidden",
        className
      )}
      data-error={view === "error" ? "" : undefined}
      data-loaded={view === "loaded" ? "" : undefined}
      data-slot="avatar-image"
      decoding="async"
      onError={() => setStatus("error")}
      onLoad={() => setStatus("loaded")}
      {...(remote && !blocked ? { referrerPolicy: "no-referrer" as const } : {})}
      src={blocked ? undefined : src}
    />
  )
}

export interface AvatarRemoteImageProps extends Omit<AvatarImageProps, "src"> {
  src: ImageSrc | RemoteImageSrc
}

export function AvatarRemoteImage({ src, ...props }: AvatarRemoteImageProps) {
  return <AvatarImage {...props} src={src as ImageSrc} />
}

export type RemoteAvatarImageProps = AvatarRemoteImageProps

export const RemoteAvatarImage = AvatarRemoteImage

export interface AvatarFallbackProps extends ComponentProps<"div"> {
  name?: string
}

export function AvatarFallback({ children, className, name, style, ...props }: AvatarFallbackProps) {
  return (
    <div
      className={cn(
        "flex size-full select-none items-center justify-center bg-muted text-muted-foreground",
        "text-[length:1em]",
        "[[data-slot=avatar-image][data-loaded]_~_&]:hidden",
        className
      )}
      data-slot="avatar-fallback"
      style={name !== undefined ? { background: fallbackFill(name), ...style } : style}
      {...props}
    >
      {children ?? <Icon aria-hidden filled name="person" size="0.9em" />}
    </div>
  )
}

export { avatarVariants }
