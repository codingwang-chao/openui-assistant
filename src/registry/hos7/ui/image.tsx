import { cva } from "class-variance-authority"
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"

import { Slot } from "../lib/as-child"
import { isDevelopment } from "../lib/dev"
import type { ImageRatio } from "../lib/image-ratio"
import { cn } from "../lib/utils"

export type ImageSrc =
  | `/${string}`
  | `./${string}`
  | `../${string}`
  | `data:image/${string}`

export type ImageRemoteSrc = `http://${string}` | `https://${string}`

export type RemoteImageSrc = ImageRemoteSrc

export function isRemoteImageSrc(src: string): src is ImageRemoteSrc {
  return /^https?:\/\//i.test(src)
}

const ImageSrcPolicyContext = createContext<"allow" | null>(null)

export interface ImageSrcPolicyProps {
  remote: "allow"
  children?: ReactNode
}

export function ImageSrcPolicy({ children, remote }: ImageSrcPolicyProps) {
  return (
    <ImageSrcPolicyContext.Provider value={remote ?? null}>{children}</ImageSrcPolicyContext.Provider>
  )
}

export function useImageSrcAllowed(): boolean {
  return useContext(ImageSrcPolicyContext) === "allow"
}

const warnedRemoteSources = new Set<string>()

export function warnRemoteImageBlocked(owner: "Image" | "AvatarImage", src: string): void {
  if (isDevelopment()) {
    const key = `${owner}\u0000${src}`
    if (warnedRemoteSources.has(key)) return
    warnedRemoteSources.add(key)
    console.error(
      `[${owner}] remote src "${src}" was not loaded. Wrap the picture in ` +
        `<ImageSrcPolicy remote="allow"> — ordinary Image/AvatarImage stay local-only (BC-50).`,
    )
  }
}

export type { ImageRatio } from "../lib/image-ratio"

const imageVariants = cva(
  [
    "relative block overflow-hidden",
    "bg-muted",
  ].join(" "),
  {
    variants: {
      ratio: {
        "1/1": "aspect-[1/1]",
        "4/3": "aspect-[4/3]",
        "3/4": "aspect-[3/4]",
        "3/2": "aspect-[3/2]",
        "2/3": "aspect-[2/3]",
        "16/9": "aspect-[16/9]",
        "9/16": "aspect-[9/16]",
        fill: "absolute inset-0",
      },
    },
  }
)

type NamedRatio = "1/1" | "4/3" | "3/4" | "3/2" | "2/3" | "16/9" | "9/16" | "fill"
const KNOWN_RATIOS = new Set<NamedRatio>(["1/1", "4/3", "3/4", "3/2", "2/3", "16/9", "9/16", "fill"])
function isNamedRatio(ratio: ImageRatio): ratio is NamedRatio {
  return KNOWN_RATIOS.has(ratio as NamedRatio)
}

export interface ImageProps extends Omit<ComponentProps<"div">, "children"> {

  src: ImageSrc
  alt: string
  ratio: ImageRatio
  fit?: "cover" | "contain"
  loading?: "lazy" | "eager"
  children?: ReactNode
}

export function Image({
  alt,
  children,
  className,
  draggable,
  fit = "cover",
  loading = "lazy",
  ratio,
  src,
  style,
  ...props
}: ImageProps) {
  if (isDevelopment() && typeof props.onClick === "function") {
    console.error(
      "[Image] onClick on the image root is not keyboard- or screen-reader-usable. " +
        "Render <ImageTrigger aria-label=…> inside <Image> instead (issue #43).",
    )
  }

  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading")

  const remoteAllowed = useImageSrcAllowed()
  const remote = isRemoteImageSrc(src)
  const blocked = remote && !remoteAllowed
  const view = blocked ? "error" : status

  useEffect(() => {
    if (blocked) warnRemoteImageBlocked("Image", src)
  }, [blocked, src])

  const settle = (node: HTMLImageElement | null) => {
    if (blocked || !node?.complete) return
    setStatus(node.naturalWidth > 0 ? "loaded" : "error")
  }

  const customRatio = isNamedRatio(ratio) ? undefined : { aspectRatio: ratio }

  return (
    <div
      className={cn(imageVariants({ ratio: isNamedRatio(ratio) ? ratio : undefined }), className)}
      style={{ ...customRatio, ...style }}
      data-error={view === "error" ? "" : undefined}
      data-loaded={view === "loaded" ? "" : undefined}
      data-slot="image"
      {...props}
    >
      <img
        alt={alt}
        className={cn(
          "absolute inset-0 size-full",
          fit === "contain" ? "object-contain" : "object-cover",
          "opacity-0 transition-opacity duration-[calc(var(--motion-duration-fast)*var(--motion-scale))] ease-(--motion-ease-out)",
          view === "loaded" && "opacity-100"
        )}
        data-slot="image-media"
        draggable={draggable ?? false}
        decoding="async"
        loading={loading}
        onError={() => setStatus("error")}
        onLoad={() => setStatus("loaded")}
        ref={settle}
        referrerPolicy={remote && !blocked ? "no-referrer" : undefined}
        src={blocked ? undefined : src}
      />
      {children}
    </div>
  )
}

export interface ImageRemoteProps extends Omit<ImageProps, "src"> {
  src: ImageSrc | ImageRemoteSrc
}

export function ImageRemote({ src, ...props }: ImageRemoteProps) {
  return <Image {...props} src={src as ImageSrc} />
}

export type RemoteImageProps = ImageRemoteProps

export const RemoteImage = ImageRemote

export function ImageFallback({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex items-center justify-center bg-muted text-muted-foreground",
        "transition-opacity duration-[calc(var(--motion-duration-fast)*var(--motion-scale))] ease-(--motion-ease-out)",
        "[[data-loaded]_&]:opacity-0",
        className
      )}
      data-slot="image-fallback"
      {...props}
    />
  )
}

const scrimVariants = cva(
  [
    "absolute inset-x-0 flex flex-col gap-1 px-3",
    "text-[length:var(--text-sm)] leading-[var(--leading-19)] text-primary-foreground",
  ].join(" "),
  {
    variants: {
      placement: {
        bottom: "bottom-0 pb-3 pt-7 on-media-scrim-bottom",
        top: "top-0 pt-3 pb-7 on-media-scrim-top",
      },
    },
    defaultVariants: { placement: "bottom" },
  }
)

export interface ImageScrimProps extends ComponentProps<"div"> {
  placement?: "top" | "bottom"
}

export function ImageScrim({ className, placement = "bottom", ...props }: ImageScrimProps) {
  return (
    <div
      className={cn(scrimVariants({ placement }), className)}
      data-placement={placement}
      data-slot="image-scrim"
      {...props}
    />
  )
}

export interface ImageTriggerProps extends Omit<ComponentProps<"button">, "type"> {
  asChild?: boolean
}

export function ImageTrigger({ asChild = false, className, ...props }: ImageTriggerProps) {
  const classes = cn(
    "absolute inset-0 z-[var(--z-base,0)] cursor-pointer appearance-none rounded-[inherit]",
    "transition-colors duration-[calc(var(--motion-duration-fast)*var(--motion-scale))]",
    "hover:bg-(--harmony-interactive-hover) active:bg-(--harmony-interactive-pressed)",
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
    className,
  )
  if (asChild) {
    return <Slot className={classes} data-slot="image-trigger" {...props} />
  }
  return <button className={classes} data-slot="image-trigger" type="button" {...props} />
}

export { imageVariants, scrimVariants }
