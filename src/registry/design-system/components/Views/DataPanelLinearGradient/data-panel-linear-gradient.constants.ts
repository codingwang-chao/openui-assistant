import type { CSSProperties } from "react"

import largeTrackSrc from "./assets/Ellipse_1_12764.svg"
import mediumTrackSrc from "./assets/Ellipse_1_13024.svg"
import smallTrackSrc from "./assets/Ellipse_1_13038.svg"
import largeGlowSrc from "./assets/Vector_1_12762.svg"
import largePurpleSrc from "./assets/Vector_1_12765.svg"
import largePinkSrc from "./assets/Vector_1_12766.svg"
import largeOrangeSrc from "./assets/Vector_1_12767.svg"
import largeYellowBottomSrc from "./assets/Vector_1_12768.svg"
import largeYellowTopSrc from "./assets/Vector_1_12769.svg"
import mediumPurpleSrc from "./assets/Vector_1_13026.svg"
import mediumPinkSrc from "./assets/Vector_1_13027.svg"
import mediumOrangeSrc from "./assets/Vector_1_13028.svg"
import mediumYellowBottomSrc from "./assets/Vector_1_13029.svg"
import mediumYellowTopSrc from "./assets/Vector_1_13030.svg"
import smallPurpleSrc from "./assets/Vector_1_13040.svg"
import smallPinkSrc from "./assets/Vector_1_13041.svg"
import smallOrangeSrc from "./assets/Vector_1_13042.svg"
import smallYellowBottomSrc from "./assets/Vector_1_13043.svg"
import smallYellowTopSrc from "./assets/Vector_1_13044.svg"

const dpLinearGradientSizes = ["Large", "Medium", "Small"] as const

type DpLinearGradientSize = (typeof dpLinearGradientSizes)[number]

type DpLinearGradientLayer = {
  src: string
  style: CSSProperties
  innerStyle?: CSSProperties
}

type DpLinearGradientTextLayer = {
  style: CSSProperties
}

type DpLinearGradientVisual = {
  frame: {
    width: number
    height: number
  }
  circle: CSSProperties
  layers: DpLinearGradientLayer[]
  value?: DpLinearGradientTextLayer
  percent?: DpLinearGradientTextLayer
  subtitle?: DpLinearGradientTextLayer
  contentGap?: number
  percentOffsetY?: number
}

const dpLinearGradientVisualMap: Record<DpLinearGradientSize, DpLinearGradientVisual> = {
  Large: {
    frame: { width: 288, height: 288 },
    circle: { left: 30, top: 30, width: 252, height: 252 },
    layers: [
      {
        src: largeTrackSrc,
        style: { left: 0, top: 0, width: 252, height: 252 },
      },
      {
        src: largeGlowSrc,
        style: {
          left: 5,
          top: 5,
          width: 227.4539794921875,
          height: 228,
          overflow: "visible",
          filter: "blur(14px)",
        },
        innerStyle: {
          inset: "-11.223722759046053% -11.238107811772965% -11.223722759046053% -11.238107811772965%",
          opacity: 1,
          WebkitMaskImage: "radial-gradient(circle at center, transparent 50%, black 100%)",
          maskImage: "radial-gradient(circle at center, transparent 50%, black 100%)",
        },
      },
      {
        src: largePurpleSrc,
        style: { left: 0.77197265625, top: 127.337646484375, width: 32.14715576171875, height: 54.89501953125 },
      },
      {
        src: largePinkSrc,
        style: { left: 8.7177734375, top: 157.79931640625, width: 44.99913024902344, height: 56.95556640625 },
      },
      {
        src: largeOrangeSrc,
        style: { left: 28.3681640625, top: 189.25634765625, width: 109.68045043945312, height: 62.792236328125 },
      },
      {
        src: largeYellowBottomSrc,
        style: { left: 114, top: 114, width: 138, height: 138 },
      },
      {
        src: largeYellowTopSrc,
        style: { left: 114, top: 0, width: 138, height: 138 },
      },
    ],
    value: {
      style: {
        fontSize: 60,
        lineHeight: "80px",
      },
    },
    percent: {
      style: {
        fontSize: 16,
        lineHeight: "22px",
        bottom: "9px",
      },
    },
    subtitle: {
      style: {
        width: 180,
        fontSize: 14,
        lineHeight: "20px",
      },
    },
    contentGap: 1,
    percentOffsetY: 3,
  },
  Medium: {
    frame: { width: 136, height: 136 },
    circle: { left: 13, top: 13, width: 128, height: 128 },
    layers: [
      {
        src: mediumTrackSrc,
        style: { left: 0, top: 0, width: 128, height: 128 },
      },
      {
        src: mediumPurpleSrc,
        style: { left: 0, top: 61.434814453125, width: 21.939971923828125, height: 32.914794921875 },
      },
      {
        src: mediumPinkSrc,
        style: { left: 3.8330078125, top: 76.13134765625, width: 28.152252197265625, height: 33.920654296875 },
      },
      {
        src: mediumOrangeSrc,
        style: { left: 13.3134765625, top: 91.307861328125, width: 59.350067138671875, height: 36.728515625 },
      },
      {
        src: mediumYellowBottomSrc,
        style: { left: 54.6279296875, top: 55, width: 73, height: 73 },
      },
      {
        src: mediumYellowTopSrc,
        style: { left: 54.6279296875, top: 0, width: 73, height: 73 },
      },
    ],
    value: {
      style: {
        fontSize: 36,
        lineHeight: "48px",
      },
    },
    percent: {
      style: {
        fontSize: 16,
        lineHeight: "22px",
      },
    },
    contentGap: 0,
    percentOffsetY: 0,
  },
  Small: {
    frame: { width: 88, height: 88 },
    circle: { left: 9, top: 9, width: 84, height: 84 },
    layers: [
      {
        src: smallTrackSrc,
        style: { left: 0, top: 0, width: 84, height: 84 },
      },
      {
        src: smallPurpleSrc,
        style: { left: 0, top: 39.094970703125, width: 16.51092529296875, height: 23.494873046875 },
      },
      {
        src: smallPinkSrc,
        style: { left: 2.439453125, top: 48.447265625, width: 20.4688720703125, height: 24.1396484375 },
      },
      {
        src: smallOrangeSrc,
        style: { left: 8.472412109375, top: 58.10498046875, width: 40.31884765625, height: 25.92333984375 },
      },
      {
        src: smallYellowBottomSrc,
        style: { left: 34.7626953125, top: 35, width: 49, height: 49 },
      },
      {
        src: smallYellowTopSrc,
        style: { left: 34.7626953125, top: 0, width: 49, height: 49 },
      },
    ],
  },
}

export { dpLinearGradientSizes, dpLinearGradientVisualMap }
export type { DpLinearGradientSize }
