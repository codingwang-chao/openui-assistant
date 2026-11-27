import type { ComponentPropsWithoutRef, ReactNode } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import type { HMSymbolIconName } from "@/registry/design-system/components/HMSymbolIcon/hmsymbol-icon.constants"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import "./icon-button.css"
import {
  type IconButtonCount,
  type IconButton通透度,
  type IconButton尺寸,
} from "./icon-button.constants"

const DEFAULT_GLYPH: HMSymbolIconName = "square_dashed"

export interface IconButtonProps extends ComponentPropsWithoutRef<"div"> {
  Icon?: IconButtonCount
  通透度?: IconButton通透度
  /** 单个按钮尺寸：40px（默认）、32px、28px */
  尺寸?: IconButton尺寸
  /** 每个按钮内嵌的 HM Symbol 图标，不足时回退为 `square_dashed` */
  glyphs?: readonly HMSymbolIconName[]
  /** 自定义槽位内容；有值时优先于 `glyphs` */
  glyphNodes?: readonly ReactNode[]
  /** 内嵌 HM Symbol 尺寸，默认按 尺寸 自动推算（40→24、32→20、28→16） */
  glyphSize?: number
}

const transparencyClassNames = {
  "材质-标准": "hm-icon-button--material-standard",
  "材质-强": "hm-icon-button--material-strong",
  "材质-降档": "hm-icon-button--material-downgraded",
} satisfies Record<IconButton通透度, string>

const sizeClassNames = {
  40: "hm-icon-button--size-40",
  32: "hm-icon-button--size-32",
  28: "hm-icon-button--size-28",
} satisfies Record<IconButton尺寸, string>

const defaultGlyphSizeByButtonSize: Record<IconButton尺寸, number> = {
  40: 24,
  32: 20,
  28: 16,
}

const standardMaterialLayerClassNames = [
  "hm-material-style-layer-floating-ultra-thin-fill-1",
  "hm-material-style-layer-floating-ultra-thin-fill-2",
  "hm-material-style-layer-floating-ultra-thin-effect-1",
  "hm-material-style-layer-floating-ultra-thin-effect-3",
  "hm-material-style-layer-floating-ultra-thin-effect-4",
  "hm-material-style-layer-floating-ultra-thin-effect-5",
  "hm-material-style-layer-floating-ultra-thin-effect-6",
  "hm-material-style-layer-floating-ultra-thin-effect-7",
  "hm-material-style-layer-floating-ultra-thin-effect-8",
] as const

function IconButton({
  Icon: iconCount = 3,
  通透度 = "材质-标准",
  尺寸 = 40,
  glyphs,
  glyphNodes,
  glyphSize,
  className,
  ...props
}: IconButtonProps) {
  const resolvedGlyphSize = glyphSize ?? defaultGlyphSizeByButtonSize[尺寸]

  return (
    <div
      className={cn(
        "hm-icon-button",
        "hm-icon",
        transparencyClassNames[通透度],
        sizeClassNames[尺寸],
        c2dClass("IconButton", {
          Icon: String(iconCount),
          通透度,
          尺寸: String(尺寸),
          glyphs: glyphs?.join(",") ?? "",
        }),
        className,
      )}
      data-icon-count={iconCount}
      data-transparency={通透度}
      data-size={尺寸}
      role="group"
      {...props}
    >
      {Array.from({ length: iconCount }, (_, index) => {
        const glyphName = glyphs?.[index] ?? DEFAULT_GLYPH
        const customGlyph = glyphNodes?.[index]
        const isStandardMaterial = 通透度 === "材质-标准"

        return (
          <span
            aria-hidden="true"
            className={cn(
              "hm-icon-button__button hm-icon__button",
              isStandardMaterial && "hm-material-style-layer-floating-ultra-thin-effect-2",
            )}
            key={`${通透度}-${glyphName}-${index + 1}`}
          >
            {isStandardMaterial &&
              standardMaterialLayerClassNames.map((layerClassName) => (
                <span
                  className={cn("hm-material-style-layer", layerClassName)}
                  key={layerClassName}
                />
              ))}
            <span className="hm-icon-button__content hm-icon__content">
              {customGlyph ?? (
                <HMSymbolIcon
                  className="hm-icon-button__glyph hm-icon__glyph"
                  name={glyphName}
                  size={resolvedGlyphSize}
                />
              )}
            </span>
          </span>
        )
      })}
    </div>
  )
}

export { IconButton }
export type { IconButtonCount, IconButton通透度, IconButton尺寸 }
