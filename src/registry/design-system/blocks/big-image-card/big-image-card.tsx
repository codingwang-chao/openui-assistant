import { forwardRef, useCallback, useEffect, useRef, useState } from "react"
import type { HTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./big-image-card.css"

interface BigImageCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 卡片背景图 URL，对应 DSL 节点 22:12741 (image 425) */
  图片?: string
  /** 主标题文案，对应 DSL 节点 22:12745 (实例 108 / Size1) */
  标题?: string
  /** 推荐语/副标题文案，对应 DSL 节点 22:12746 */
  推荐语?: string
  /** 地点数量，对应 DSL 节点 22:12752 */
  地点数?: number
  /** 地点名称，对应 DSL 节点 22:12752 (SemiBold span "圣家堂") */
  地点名?: string
  /** 卡片背景色，对应 DSL 节点 22:12740 fill #735631。不传时自动从图片底部提取平均色 */
  卡片背景色?: string
}

/** 从图片底部区域提取平均色 */
function extractAverageColor(
  img: HTMLImageElement,
  sampleHeightRatio = 0.25,
): string {
  const canvas = document.createElement("canvas")
  const sampleHeight = Math.floor(img.naturalHeight * sampleHeightRatio)
  const sampleY = img.naturalHeight - sampleHeight

  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext("2d")
  if (!ctx) return "#735631"

  ctx.drawImage(img, 0, 0)

  const imageData = ctx.getImageData(
    0,
    sampleY,
    img.naturalWidth,
    sampleHeight,
  )
  const { data } = imageData

  let r = 0
  let g = 0
  let b = 0
  const pixelCount = imageData.width * imageData.height

  for (let i = 0; i < data.length; i += 4) {
    r += data[i]
    g += data[i + 1]
    b += data[i + 2]
  }

  r = Math.round(r / pixelCount)
  g = Math.round(g / pixelCount)
  b = Math.round(b / pixelCount)

  return `#${((1 << 24) + (r << 16) + (g << 8) + b)
    .toString(16)
    .slice(1)}`
}

/** 将 hex 颜色转为 rgb 分量字符串，供 CSS 渐变使用 */
function hexToRgbParts(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "")
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

const BigImageCard = forwardRef<HTMLDivElement, BigImageCardProps>(
  function BigImageCard(
    {
      图片,
      标题 = "吃brunch！好chill！",
      推荐语 = "推荐语占位推荐语占位推荐语占位推荐语占位推荐语占位推荐语占位",
      地点数 = 12,
      地点名 = "圣家堂",
      卡片背景色,
      className,
      style,
      ...props
    },
    ref,
  ) {
    const imgRef = useRef<HTMLImageElement>(null)
    const [extractedColor, setExtractedColor] = useState<string | null>(null)

    const handleImageLoad = useCallback(() => {
      if (卡片背景色 || !imgRef.current) return
      try {
        const color = extractAverageColor(imgRef.current)
        setExtractedColor(color)
      } catch {
        // cross-origin image without CORS — silently fall back to default
      }
    }, [卡片背景色])

    // Re-extract when image src changes
    useEffect(() => {
      setExtractedColor(null)
    }, [图片])

    const activeColor = 卡片背景色 || extractedColor || "#735631"
    const rgb = hexToRgbParts(activeColor)

    const gradientStyle =
      卡片背景色 || extractedColor
        ? {
            background: `linear-gradient(to bottom, rgba(${rgb.r},${rgb.g},${rgb.b},0) 0%, rgba(${rgb.r},${rgb.g},${rgb.b},0.05) 20%, rgba(${rgb.r},${rgb.g},${rgb.b},0.25) 40%, rgba(${rgb.r},${rgb.g},${rgb.b},1) 66%, rgba(${rgb.r},${rgb.g},${rgb.b},1) 100%)`,
          }
        : undefined

    return (
      <div
        ref={ref}
        className={cn(
          "pixso-big-image-card",
          c2dClass("BigImageCard", {
            图片: 图片 ?? "",
            标题,
            推荐语,
            地点数: String(地点数),
            地点名,
            卡片背景色: 卡片背景色 ?? "",
          }),
          className,
        )}
        style={{
          ...style,
          backgroundColor: activeColor,
        }}
        {...props}
      >
        {/* Background image — DSL 22:12741, 328×246 */}
        {图片 && (
          <img
            ref={imgRef}
            className="pixso-big-image-card__image"
            src={图片}
            alt={标题}
            crossOrigin="anonymous"
            onLoad={handleImageLoad}
          />
        )}

        {/* Gradient overlay — auto-colored from image bottom */}
        <div
          className="pixso-big-image-card__gradient"
          style={gradientStyle}
        />

        {/* Bottom content — DSL verticalConstraint: MAX */}
        <div className="pixso-big-image-card__content">
          {/* Title — DSL 22:12745, fontSize 24 Bold white 90% */}
          <h3 className="pixso-big-image-card__title">{标题}</h3>

          {/* Recommendation — DSL 22:12746, fontSize 14 Regular white 40%, text-shadow */}
          {推荐语 && <p className="pixso-big-image-card__rec">{推荐语}</p>}

          {/* Location row — DSL 22:12747 icon + 22:12752 text */}
          <div className="pixso-big-image-card__location">
            <span className="pixso-big-image-card__location-icon">
              <HMSymbolIcon name="local_fill" size={16} />
            </span>
            <span className="pixso-big-image-card__location-text">
              {地点名 && (
                <span className="pixso-big-image-card__location-name">
                  {地点名}
                </span>
              )}
              {" 等 "}
              {地点数}
              {" 个地点"}
            </span>
          </div>
        </div>
      </div>
    )
  },
)

export { BigImageCard }
export type { BigImageCardProps }
