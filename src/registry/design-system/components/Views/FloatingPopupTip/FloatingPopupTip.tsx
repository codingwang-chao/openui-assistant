import * as React from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "@/registry/design-system/styles/harmony-heiti-fallback.css"
import defaultImageSrcAsset from "../PopupTip/assets/popup-tip-default-image.png"
const defaultImageSrc = (defaultImageSrcAsset as unknown as { src: string }).src
import "./floating-popup-tip.css"

const floatingPopupTipTypes = [
  "Text",
  "multiline text",
  "Full pattern",
] as const

const floatingPopupTipTransparencies = [
  "标准",
  "强",
  "降档",
  "弱",
] as const

export type FloatingPopupTipType = (typeof floatingPopupTipTypes)[number]
export type FloatingPopupTipTransparency =
  (typeof floatingPopupTipTransparencies)[number]

export interface FloatingPopupTipProps
  extends React.HTMLAttributes<HTMLDivElement> {
  类型?: FloatingPopupTipType
  通透度?: FloatingPopupTipTransparency
  close?: boolean
  image?: boolean
  Link?: boolean
  title?: string
  description?: string
  linkText1?: string
  linkText2?: string
  imageSrc?: string
  onClose?: () => void
}

const popupTipDefaultText =
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
const popupTipDefaultDescription =
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
const popupTipDefaultTitle = "Title"
const popupTipDefaultLinkText = "Text button"
const harmonyBodyFont = {
  fontFamily: "HarmonyHeiTi, HarmonyHeiTi-Regular, var(--font-sans)",
} as const
const harmonyMediumFont = {
  fontFamily: "HarmonyHeiTi, HarmonyHeiTi-Medium, var(--font-sans)",
} as const

function CloseIcon({ className }: { className?: string }) {
  return (
    <HMSymbolIcon
      className={cn("hm-floating-popup-tip__close-icon", className)}
      name="xmark"
      size={18}
    />
  )
}

function TextLink({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <p className={cn("hm-floating-popup-tip__link", className)} style={harmonyMediumFont}>
      {children}
    </p>
  )
}

function FloatingPopupTipArrow() {
  return (
    <div
      aria-hidden="true"
      className="hm-floating-popup-tip__arrow hm-material-style-layer-floating-thick-effect-1"
    >
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-3" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-4" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-5" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-6" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-7" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-8" />
    </div>
  )
}

function FloatingPopupTip({
  类型 = "Text",
  通透度 = "标准",
  close = true,
  image = true,
  Link = true,
  title,
  description,
  linkText1 = popupTipDefaultLinkText,
  linkText2 = popupTipDefaultLinkText,
  imageSrc,
  onClose,
  className,
  ...props
}: FloatingPopupTipProps) {
  const isText = 类型 === "Text"
  const isMultiline = 类型 === "multiline text"
  const isFullPattern = 类型 === "Full pattern"

  const resolvedTitle = title ?? (isFullPattern ? popupTipDefaultTitle : popupTipDefaultText)
  const resolvedDescription = description ?? popupTipDefaultDescription
  const resolvedImageSrc = imageSrc ?? defaultImageSrc

  return (
    <div
      className={cn(
        "hm-floating-popup-tip",
        "hm-material-style-layer-floating-thick-effect-1",
        className,
      )}
      data-类型={类型}
      data-通透度={通透度}
      {...props}
    >
      <FloatingPopupTipArrow />

      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-3" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-4" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-5" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-6" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-7" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-8" />

      {isFullPattern && image ? (
        <div
          aria-hidden="true"
          className="hm-floating-popup-tip__image"
          style={{ backgroundImage: `url(${resolvedImageSrc})` }}
        />
      ) : null}

      <div className="hm-floating-popup-tip__content">
        <div className="hm-floating-popup-tip__primary-row">
          {isFullPattern ? (
            <p className="hm-floating-popup-tip__title" style={harmonyMediumFont}>
              {resolvedTitle}
            </p>
          ) : isMultiline ? (
            <p
              className="hm-floating-popup-tip__text hm-floating-popup-tip__text--multiline"
              style={harmonyBodyFont}
            >
              {resolvedDescription}
            </p>
          ) : (
            <p
              className="hm-floating-popup-tip__text hm-floating-popup-tip__text--single"
              style={harmonyBodyFont}
            >
              {resolvedTitle}
            </p>
          )}

          {close ? (
            <button
              aria-label="关闭"
              className={cn("hm-floating-popup-tip__close", isText && "hm-floating-popup-tip__close--text")}
              onClick={onClose}
              type="button"
            >
              <CloseIcon />
            </button>
          ) : null}
        </div>

        {isFullPattern ? (
          <p
            className="hm-floating-popup-tip__text hm-floating-popup-tip__text--multiline"
            style={harmonyBodyFont}
          >
            {resolvedDescription}
          </p>
        ) : null}

        {(isMultiline || isFullPattern) && Link ? (
          <div className="hm-floating-popup-tip__links">
            <TextLink>{linkText1}</TextLink>
            <TextLink>{linkText2}</TextLink>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export {
  CloseIcon,
  FloatingPopupTip,
  FloatingPopupTipArrow,
  TextLink,
  floatingPopupTipTransparencies,
  floatingPopupTipTypes,
}
