/* eslint-disable react-refresh/only-export-components */
import { useId, type CSSProperties, type HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./gauge-ring.css"

const gaugeRingTypes = [
  "Default",
  "Line",
  "Double Data",
  "Multi Segment",
  "Progress",
] as const

const gaugeRingSizes = ["Large", "Small", "Mini"] as const

type GaugeRingType = (typeof gaugeRingTypes)[number]
type GaugeRingSize = (typeof gaugeRingSizes)[number]

interface GaugeRingSegmentGradientStop {
  offset: string
  color: string
  stopOpacity?: number
}

interface GaugeRingSegment {
  color: string
  percentage: number
  endColor?: string
  gradientStops?: GaugeRingSegmentGradientStop[]
}

interface GaugeRingGradientStop {
  offset: string
  color: string
}

interface GaugeRingProps extends HTMLAttributes<HTMLDivElement> {
  类型?: GaugeRingType
  尺寸?: GaugeRingSize
  数值?: number | string
  标签?: string
  说明?: string
  左值?: number | string
  右值?: number | string
  进度?: number
  分段?: GaugeRingSegment[]
}

interface SizeConfig {
  container: number
  radius: number
  stroke: number
  mainTop: number
  defaultMainSize: number
  defaultMainLine: number
  standardMainSize: number
  standardMainLine: number
  bottomLabelSize: number
  bottomLabelLine: number
  bottomLabelBottom: number
  bottomRowSize: number
  bottomRowLine: number
  bottomRowBottom: number
  subtitleSize: number
  subtitleLine: number
  subtitleGap: number
  runnerSize: number
  runnerBottom: number
  arrowSize: number
  arrowTop: number
  arrowLeft: number
  arrowRight: number
}

const SIZE_CONFIG: Record<GaugeRingSize, SizeConfig> = {
  Large: {
    container: 288,
    radius: 118,
    stroke: 18,
    mainTop: 74,
    defaultMainSize: 56,
    defaultMainLine: 72,
    standardMainSize: 80,
    standardMainLine: 108,
    bottomLabelSize: 30,
    bottomLabelLine: 40,
    bottomLabelBottom: 18,
    bottomRowSize: 48,
    bottomRowLine: 64,
    bottomRowBottom: 16,
    subtitleSize: 16,
    subtitleLine: 24,
    subtitleGap: 2,
    runnerSize: 68,
    runnerBottom: 8,
    arrowSize: 24,
    arrowTop: 42,
    arrowLeft: 34,
    arrowRight: 32,
  },
  Small: {
    container: 136,
    radius: 60,
    stroke: 10,
    mainTop: 32,
    defaultMainSize: 48,
    defaultMainLine: 64,
    standardMainSize: 36,
    standardMainLine: 64,
    bottomLabelSize: 26,
    bottomLabelLine: 36,
    bottomLabelBottom: 8,
    bottomRowSize: 20,
    bottomRowLine: 28,
    bottomRowBottom: 7,
    subtitleSize: 14,
    subtitleLine: 20,
    subtitleGap: 0,
    runnerSize: 32,
    runnerBottom: 6,
    arrowSize: 14,
    arrowTop: 18,
    arrowLeft: 13,
    arrowRight: 12,
  },
  Mini: {
    container: 88,
    radius: 38,
    stroke: 8,
    mainTop: 20,
    defaultMainSize: 30,
    defaultMainLine: 40,
    standardMainSize: 30,
    standardMainLine: 40,
    bottomLabelSize: 14,
    bottomLabelLine: 20,
    bottomLabelBottom: 4,
    bottomRowSize: 14,
    bottomRowLine: 20,
    bottomRowBottom: 5,
    subtitleSize: 12,
    subtitleLine: 16,
    subtitleGap: 0,
    runnerSize: 24,
    runnerBottom: 2,
    arrowSize: 10,
    arrowTop: 11,
    arrowLeft: 8,
    arrowRight: 7,
  },
}

const ARC_START_ANGLE = 228
const ARC_END_ANGLE = 492
const LARGE_SHORT_ARC_ANGLE_DELTA = 10
const SMALL_SHORT_ARC_ANGLE_DELTA = 18

const DEFAULT_SEGMENTS: GaugeRingSegment[] = [
  {
    color: "#0A59F7",
    percentage: 21,
    endColor: "#87C2FF",
    gradientStops: [
      { offset: "0%", color: "#0A59F7", stopOpacity: 1.0 },
      { offset: "100%", color: "#87C2FF", stopOpacity: 0.72 },
    ],
  },
  {
    color: "#48D7DE",
    percentage: 14,
    endColor: "#87D8FF",
    gradientStops: [
      { offset: "0%", color: "#48D7DE", stopOpacity: 1.0 },
      { offset: "100%", color: "#87D8FF", stopOpacity: 0.30 },
    ],
  },
  {
    color: "#59D14A",
    percentage: 18,
    endColor: "#59D14A",
    gradientStops: [
      { offset: "0%", color: "#59D14A", stopOpacity: 1.0 },
      { offset: "100%", color: "#59D14A", stopOpacity: 0.30 },
    ],
  },
  {
    color: "#D5F220",
    percentage: 10,
    endColor: "#D5F220",
    gradientStops: [
      { offset: "0%", color: "#D5F220", stopOpacity: 1.0 },
      { offset: "55.9511065%", color: "#D5F220", stopOpacity: 0.41568628 },
      { offset: "100%", color: "#D5F220", stopOpacity: 0 },
    ],
  },
  {
    color: "#FFC51B",
    percentage: 11,
    endColor: "#FFC51B",
    gradientStops: [
      { offset: "0%", color: "#FFC51B", stopOpacity: 1.0 },
      { offset: "43.2942301%", color: "#FFC51B", stopOpacity: 0.486274511 },
      { offset: "100%", color: "#FFC51B", stopOpacity: 0 },
    ],
  },
  {
    color: "#FF781B",
    percentage: 8,
    endColor: "#FFB81B",
    gradientStops: [
      { offset: "0%", color: "#FF781B", stopOpacity: 1.0 },
      { offset: "53.9652407%", color: "#FFB81B", stopOpacity: 0.419607848 },
      { offset: "100%", color: "#FFC51B", stopOpacity: 0 },
    ],
  },
  {
    color: "#FF473A",
    percentage: 18,
    endColor: "#EA493E",
    gradientStops: [
      { offset: "0%", color: "#EA493E", stopOpacity: 1.0 },
      { offset: "55.5108964%", color: "#FF473A", stopOpacity: 0.517647088 },
      { offset: "100%", color: "#EA493E", stopOpacity: 0 },
    ],
  },
]

const DEFAULT_SEGMENTS_SMALL_MINI: GaugeRingSegment[] = [
  {
    color: "#0A59F7",
    percentage: 21,
    gradientStops: [
      { offset: "0%", color: "#0A59F7", stopOpacity: 1.0 },
      { offset: "100%", color: "#87C2FF", stopOpacity: 0.721568627 },
    ],
  },
  {
    color: "#48D7DE",
    percentage: 14,
    gradientStops: [
      { offset: "0%", color: "#48D7DE", stopOpacity: 1.0 },
      { offset: "100%", color: "#87D8FF", stopOpacity: 0.301960784 },
    ],
  },
  {
    color: "#59D14A",
    percentage: 18,
    gradientStops: [
      { offset: "0%", color: "#59D14A", stopOpacity: 1.0 },
      { offset: "100%", color: "#59D14A", stopOpacity: 0.301960784 },
    ],
  },
  {
    color: "#D5F220",
    percentage: 10,
    gradientStops: [
      { offset: "0%", color: "#D5F220", stopOpacity: 1.0 },
      { offset: "55.9511065%", color: "#D5F220", stopOpacity: 0.41568628 },
      { offset: "100%", color: "#D5F220", stopOpacity: 0 },
    ],
  },
  {
    color: "#FFC51B",
    percentage: 11,
    gradientStops: [
      { offset: "0%", color: "#FFC51B", stopOpacity: 1.0 },
      { offset: "43.2942301%", color: "#FFC51B", stopOpacity: 0.486274511 },
      { offset: "100%", color: "#FFC51B", stopOpacity: 0 },
    ],
  },
  {
    color: "#FF781B",
    percentage: 8,
    gradientStops: [
      { offset: "0%", color: "#FF781B", stopOpacity: 1.0 },
      { offset: "58.2156003%", color: "#FFB81B", stopOpacity: 0.419607843 },
      { offset: "100%", color: "#FFC51B", stopOpacity: 0 },
    ],
  },
  {
    color: "#FF473A",
    percentage: 18,
    gradientStops: [
      { offset: "0%", color: "#EA493E", stopOpacity: 1.0 },
      { offset: "53.8205028%", color: "#FF473A", stopOpacity: 0.517647059 },
      { offset: "100%", color: "#EA493E", stopOpacity: 0 },
    ],
  },
]

const DEFAULT_GRADIENT_STOPS: GaugeRingGradientStop[] = [
  { offset: "0%", color: "#FF4A43" },
  { offset: "18%", color: "#FF7A36" },
  { offset: "48%", color: "#FBD530" },
  { offset: "100%", color: "#44D54F" },
]

const LINE_GRADIENT_STOPS: Record<GaugeRingSize, GaugeRingGradientStop[]> = {
  Large: [
    { offset: "0%", color: "#44D54F" },
    { offset: "18%", color: "#B9DB26" },
    { offset: "44%", color: "#F7AF1F" },
    { offset: "74%", color: "#F56B31" },
    { offset: "100%", color: "#F0453F" },
  ],
  Small: [
    { offset: "0%", color: "#44D54F" },
    { offset: "18%", color: "#B9DB26" },
    { offset: "44%", color: "#F7AF1F" },
    { offset: "74%", color: "#F56B31" },
    { offset: "100%", color: "#F0453F" },
  ],
  Mini: DEFAULT_GRADIENT_STOPS,
}

const VARIANT_DEFAULTS: Record<
  GaugeRingType,
  Record<
    GaugeRingSize,
    {
      数值: string
      标签?: string
      说明?: string
      左值?: string
      右值?: string
      进度?: number
    }
  >
> = {
  Default: {
    Large: { 数值: "22", 标签: "AQI", 说明: "已超出正常值范围" },
    Small: { 数值: "22", 标签: "AQI" },
    Mini: { 数值: "22", 标签: "AQI" },
  },
  Line: {
    Large: { 数值: "40", 左值: "18", 右值: "30" },
    Small: { 数值: "2222", 左值: "18", 右值: "30" },
    Mini: { 数值: "22", 标签: "AQI" },
  },
  "Double Data": {
    Large: { 数值: "40", 左值: "18", 右值: "30", 进度: 86 },
    Small: { 数值: "22", 左值: "18", 右值: "30", 进度: 86 },
    Mini: { 数值: "22", 标签: "AQI", 进度: 86 },
  },
  Progress: {
    Large: { 数值: "40", 进度: 84 },
    Small: { 数值: "40", 进度: 84 },
    Mini: { 数值: "40", 进度: 84 },
  },
  "Multi Segment": {
    Large: { 数值: "40", 标签: "AQI" },
    Small: { 数值: "22", 标签: "AQI" },
    Mini: { 数值: "22", 标签: "AQI" },
  },
}

function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number,
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180

  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  }
}

function describeArc(
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number,
  endAngle: number,
) {
  const start = polarToCartesian(centerX, centerY, radius, endAngle)
  const end = polarToCartesian(centerX, centerY, radius, startAngle)
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1"

  return [
    "M",
    start.x,
    start.y,
    "A",
    radius,
    radius,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
  ].join(" ")
}

function clampProgress(value: number | undefined, fallback: number) {
  return Math.max(0, Math.min(100, value ?? fallback))
}

function ArrowBadge({
  size,
  className,
}: {
  size: number
  className?: string
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 15.0809 12.1196"
      width={size}
      height={(size * 12.1196) / 15.0809}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6.2827 2.55904L2.28395 7.87839C1.59029 8.80112 2.24863 10.1196 3.40301 10.1196L11.6776 10.1196C12.853 10.1196 13.5051 8.75866 12.7687 7.84252L8.49295 2.52317C7.92083 1.81141 6.83143 1.82909 6.2827 2.55904Z"
        fill="rgba(0,0,0,0.898039)"
        fillRule="evenodd"
      />
      <path
        d="M4.68404 1.35726L0.685282 6.67661C0.55145 6.85464 0.436684 7.04195 0.340985 7.23855C0.292567 7.33801 0.249029 7.43985 0.210372 7.54407Q0.125466 7.77298 0.0748653 8.00923L0.0748619 8.00924Q0.025437 8.24001 0.00874329 8.47779Q-0.0219537 8.91502 0.0551218 9.33234L0.0551873 9.3327C0.11251 9.64287 0.214486 9.9448 0.361117 10.2385Q0.581057 10.679 0.901278 11.0273L0.901306 11.0273C1.09287 11.2356 1.31135 11.4192 1.55675 11.5781C1.69018 11.6645 1.8283 11.7407 1.97112 11.8068C2.11725 11.8745 2.2683 11.9316 2.42425 11.978Q2.584 12.0256 2.74684 12.0572Q3.06887 12.1196 3.40301 12.1196L11.6776 12.1196C11.9053 12.1196 12.1288 12.0979 12.348 12.0545C12.4569 12.0329 12.5647 12.0059 12.6714 11.9736Q12.9089 11.9018 13.1309 11.7971L13.1309 11.7971L13.131 11.7971C13.2754 11.729 13.4149 11.6506 13.5495 11.5617C13.7964 11.3987 14.0154 11.2106 14.2066 10.9976C14.4205 10.7593 14.5995 10.4898 14.7437 10.1889C14.8879 9.88807 14.9858 9.57966 15.0375 9.26368L15.0375 9.26365Q15.1069 8.83992 15.0655 8.39805Q15.0429 8.15716 14.9867 7.92437C14.9484 7.76528 14.8983 7.60902 14.8364 7.4556C14.7947 7.35214 14.7482 7.25121 14.6968 7.15282Q14.5416 6.85578 14.3276 6.5895L10.0518 1.27015Q9.78345 0.936329 9.45213 0.685791C9.25543 0.537048 9.04208 0.410321 8.81209 0.305612Q8.47572 0.152476 8.12274 0.0761378C7.8704 0.0215625 7.61168 -0.00357425 7.3466 0.000727415Q6.949 0.0071795 6.57334 0.101274L6.57332 0.101281C6.33977 0.159782 6.11259 0.243689 5.89178 0.353002Q5.55207 0.521174 5.26442 0.753741L5.26423 0.753888Q4.94133 1.015 4.68404 1.35726ZM2.28395 7.87839L6.2827 2.55904C6.83143 1.82909 7.92083 1.81141 8.49295 2.52317L12.7687 7.84252C13.5051 8.75866 12.853 10.1196 11.6776 10.1196L3.40301 10.1196C2.24863 10.1196 1.59029 8.80112 2.28395 7.87839Z"
        fill="#fff"
        fillRule="evenodd"
      />
    </svg>
  )
}

function RunBadge({ size }: { size: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 22.5249 24.5317"
      width={size}
      height={(size * 24.5317) / 22.5249}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18.1231 2.02021C18.1231 2.99123 17.3313 3.77904 16.3563 3.77904C15.3793 3.77904 14.5874 2.99123 14.5874 2.02021C14.5874 1.04848 15.3793 0.261719 16.3563 0.261719C17.3313 0.261719 18.1231 1.04848 18.1231 2.02021ZM17.6106 16.6074C18.2663 18.7381 18.888 21.5421 19.1928 23.2292L19.2289 23.4319C19.3075 23.8052 19.0625 24.1707 18.6819 24.2475C18.3529 24.3143 18.0293 24.1427 17.898 23.853L17.8271 23.7083C17.3903 22.7958 16.4128 20.5726 15.6993 18.761C15.3908 17.9775 14.9324 17.2605 14.2002 16.7842C12.8519 15.9072 10.4291 14.4589 9.91724 13.9798C9.16768 13.2782 9.0391 12.3429 9.47696 11.4C9.53395 11.2772 10.2227 9.56792 10.6856 8.43807C10.8548 8.36948 11.0098 8.31454 11.1227 8.29099C11.3344 8.24629 11.6544 8.14528 11.9314 8.02243C11.9699 8.00537 12.0071 7.98797 12.0436 7.97022L12.054 7.9651C12.0864 7.94907 12.1176 7.93269 12.1479 7.91631C12.1538 7.91289 12.16 7.90948 12.1659 7.90641C12.1923 7.8914 12.2174 7.87638 12.2417 7.86137C12.2493 7.85659 12.257 7.85181 12.2643 7.84703C12.2855 7.83338 12.3049 7.81939 12.3233 7.8054C12.3313 7.7996 12.3397 7.7938 12.347 7.788C12.3637 7.77469 12.3776 7.76172 12.3915 7.7491C12.3984 7.74227 12.4061 7.73579 12.4123 7.72931C12.4245 7.71668 12.4335 7.7044 12.4429 7.69177C12.4481 7.68494 12.454 7.67812 12.4585 7.67129C12.4665 7.65867 12.471 7.6457 12.4756 7.63308C12.4776 7.62727 12.4815 7.62113 12.4829 7.61499C12.487 7.59656 12.4881 7.57814 12.4839 7.56039C12.4811 7.54776 12.4735 7.5365 12.4617 7.52661C12.453 7.5191 12.4398 7.5133 12.4269 7.5075C12.4224 7.50545 12.4196 7.50272 12.4144 7.50067C12.2962 7.45665 12.0401 7.45563 11.7225 7.47849L11.7225 7.47815C11.2788 7.51023 10.7137 7.58974 10.2307 7.6672L8.97759 7.84703C8.97759 7.84703 6.25248 10.0781 5.73644 10.6681L5.49527 10.9626C5.34341 11.1277 5.09321 11.183 4.87811 11.0823C4.63972 10.9711 4.52539 10.707 4.59906 10.4661L4.6776 10.2603C5.32152 8.88509 7.7179 6.27596 7.7179 6.27596L7.72589 6.27084C7.84821 6.1299 8.00737 6.02344 8.1905 5.96406L8.19884 5.95894C8.19884 5.95894 9.36124 5.57197 12.0255 4.90382C13.0194 4.65472 13.6616 4.55746 13.6616 4.55746L13.6637 4.56019C13.8006 4.53665 13.9406 4.52197 14.0845 4.52197C15.4262 4.52197 16.5156 5.59074 16.5156 6.91033C16.5156 7.35223 16.3909 7.76479 16.1782 8.11969L16.1792 8.12139L13.475 12.4135C13.475 12.4135 16.1851 14.7521 16.8826 15.4502C17.2652 15.8335 17.4653 16.1358 17.6106 16.6074ZM21.7403 10.4977C19.9054 10.4309 17.794 9.99455 17.794 9.99455L16.9966 8.0732C16.9803 8.03378 16.9544 8.00565 16.9478 8.09767C16.9367 8.25457 16.8864 8.53158 16.6965 8.88216C16.3917 9.44451 16.1152 9.75906 15.7925 10.358C15.8193 10.4036 16.2195 11.2853 16.2777 11.3688C16.462 11.6316 16.7605 11.8024 17.1004 11.8117L17.1053 11.8144C17.1053 11.8144 20.0866 11.8661 21.8939 11.5153C22.1078 11.4489 22.2631 11.251 22.2631 11.0173C22.2631 10.7304 22.0292 10.4977 21.7403 10.4977ZM7.51722 15.9257L8.68176 13.9629C8.68176 13.9629 8.95265 14.4109 9.40017 14.7676C9.79359 15.0816 11.0475 15.8165 11.0475 15.8165L9.40332 17.9345C8.8186 18.6228 8.2681 18.7118 7.32837 18.6769C4.06863 18.5546 1.97867 18.3502 1.12656 18.225L0.895114 18.1836C0.585128 18.1533 0.322967 17.9319 0.272 17.6306C0.210911 17.2707 0.47377 16.9329 0.859158 16.8758L1.18939 16.8383C3.16799 16.7099 4.68057 16.6013 6.54502 16.4673C6.9538 16.4376 7.33256 16.2674 7.51722 15.9257Z"
        fill="#CFFF00"
      />
      <path
        d="M18.1231 2.02021C18.1231 2.99123 17.3313 3.77904 16.3563 3.77904C15.3793 3.77904 14.5874 2.99123 14.5874 2.02021C14.5874 1.04848 15.3793 0.261719 16.3563 0.261719C17.3313 0.261719 18.1231 1.04848 18.1231 2.02021ZM17.6106 16.6074C18.2663 18.7381 18.888 21.5421 19.1928 23.2292L19.2289 23.4319C19.3075 23.8052 19.0625 24.1707 18.6819 24.2475C18.3529 24.3143 18.0293 24.1427 17.898 23.853L17.8271 23.7083C17.3903 22.7958 16.4128 20.5726 15.6993 18.761C15.3908 17.9775 14.9324 17.2605 14.2002 16.7842C12.8519 15.9072 10.4291 14.4589 9.91724 13.9798C9.16768 13.2782 9.0391 12.3429 9.47696 11.4C9.53395 11.2772 10.2227 9.56792 10.6856 8.43807C10.8548 8.36948 11.0098 8.31454 11.1227 8.29099C11.3344 8.24629 11.6544 8.14528 11.9314 8.02243C11.9699 8.00537 12.0071 7.98797 12.0436 7.97022L12.054 7.9651C12.0864 7.94907 12.1176 7.93269 12.1479 7.91631C12.1538 7.91289 12.16 7.90948 12.1659 7.90641C12.1923 7.8914 12.2174 7.87638 12.2417 7.86137C12.2493 7.85659 12.257 7.85181 12.2643 7.84703C12.2855 7.83338 12.3049 7.81939 12.3233 7.8054C12.3313 7.7996 12.3397 7.7938 12.347 7.788C12.3637 7.77469 12.3776 7.76172 12.3915 7.7491C12.3984 7.74227 12.4061 7.73579 12.4123 7.72931C12.4245 7.71668 12.4335 7.7044 12.4429 7.69177C12.4481 7.68494 12.454 7.67812 12.4585 7.67129C12.4665 7.65867 12.471 7.6457 12.4756 7.63308C12.4776 7.62727 12.4815 7.62113 12.4829 7.61499C12.487 7.59656 12.4881 7.57814 12.4839 7.56039C12.4811 7.54776 12.4735 7.5365 12.4617 7.52661C12.453 7.5191 12.4398 7.5133 12.4269 7.5075C12.4224 7.50545 12.4196 7.50272 12.4144 7.50067C12.2962 7.45665 12.0401 7.45563 11.7225 7.47849L11.7225 7.47815C11.2788 7.51023 10.7137 7.58974 10.2307 7.6672L8.97759 7.84703C8.97759 7.84703 6.25248 10.0781 5.73644 10.6681L5.49527 10.9626C5.34341 11.1277 5.09321 11.183 4.87811 11.0823C4.63972 10.9711 4.52539 10.707 4.59906 10.4661L4.6776 10.2603C5.32152 8.88509 7.7179 6.27596 7.7179 6.27596L7.72589 6.27084C7.84821 6.1299 8.00737 6.02344 8.1905 5.96406L8.19884 5.95894C8.19884 5.95894 9.36124 5.57197 12.0255 4.90382C13.0194 4.65472 13.6616 4.55746 13.6616 4.55746L13.6637 4.56019C13.8006 4.53665 13.9406 4.52197 14.0845 4.52197C15.4262 4.52197 16.5156 5.59074 16.5156 6.91033C16.5156 7.35223 16.3909 7.76479 16.1782 8.11969L16.1792 8.12139L13.475 12.4135C13.475 12.4135 16.1851 14.7521 16.8826 15.4502C17.2652 15.8335 17.4653 16.1358 17.6106 16.6074ZM21.7403 10.4977C19.9054 10.4309 17.794 9.99455 17.794 9.99455L16.9966 8.0732C16.9803 8.03378 16.9544 8.00565 16.9478 8.09767C16.9367 8.25457 16.8864 8.53158 16.6965 8.88216C16.3917 9.44451 16.1152 9.75906 15.7925 10.358C15.8193 10.4036 16.2195 11.2853 16.2777 11.3688C16.462 11.6316 16.7605 11.8024 17.1004 11.8117L17.1053 11.8144C17.1053 11.8144 20.0866 11.8661 21.8939 11.5153C22.1078 11.4489 22.2631 11.251 22.2631 11.0173C22.2631 10.7304 22.0292 10.4977 21.7403 10.4977ZM7.51722 15.9257L8.68176 13.9629C8.68176 13.9629 8.95265 14.4109 9.40017 14.7676C9.79359 15.0816 11.0475 15.8165 11.0475 15.8165L9.40332 17.9345C8.8186 18.6228 8.2681 18.7118 7.32837 18.6769C4.06863 18.5546 1.97867 18.3502 1.12656 18.225L0.895114 18.1836C0.585128 18.1533 0.322967 17.9319 0.272 17.6306C0.210911 17.2707 0.47377 16.9329 0.859158 16.8758L1.18939 16.8383C3.16799 16.7099 4.68057 16.6013 6.54502 16.4673C6.9538 16.4376 7.33256 16.2674 7.51722 15.9257Z"
        stroke="#CFFF00"
        strokeWidth="0.523716"
      />
    </svg>
  )
}

function ArcPath({
  path,
  stroke,
  strokeWidth,
  dasharray,
  dashoffset,
  opacity,
  linecap = "round",
  filter,
}: {
  path: string
  stroke: string
  strokeWidth: number
  dasharray?: string
  dashoffset?: number
  opacity?: number
  linecap?: "round" | "butt"
  filter?: string
}) {
  return (
    <path
      d={path}
      pathLength={100}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap={linecap}
      strokeDasharray={dasharray}
      strokeDashoffset={dashoffset}
      opacity={opacity}
      filter={filter}
    />
  )
}

interface ExactMultiSegmentGradientStop {
  offset: string
  color: string
  stopOpacity: number
}

interface ExactMultiSegmentGradient {
  id: string
  x1: number
  y1: number
  x2: number
  y2: number
  stops: ExactMultiSegmentGradientStop[]
}

interface ExactMultiSegmentPath {
  d: string
  fill?: string
  stroke?: string
  strokeWidth?: number
}

const EXACT_MULTI_SEGMENT_GRADIENTS: ExactMultiSegmentGradient[] = [
  {
    id: "paint_linear_0",
    x1: 196.296631,
    y1: 252.146332,
    x2: 244.904404,
    y2: 199.322739,
    stops: [
      { offset: "0", color: "rgb(234,73,62)", stopOpacity: 1 },
      { offset: "0.555108964", color: "rgb(255,71,58)", stopOpacity: 0.517647088 },
      { offset: "1", color: "rgb(234,73,62)", stopOpacity: 0 },
    ],
  },
  {
    id: "paint_linear_1",
    x1: 231.11293,
    y1: 199.322769,
    x2: -51.3693848,
    y2: 321.344269,
    stops: [
      { offset: "0", color: "rgb(255,255,255)", stopOpacity: 0 },
      { offset: "1", color: "rgb(255,255,255)", stopOpacity: 1 },
    ],
  },
  {
    id: "paint_linear_2",
    x1: 225.415024,
    y1: 222.318848,
    x2: 264.20282,
    y2: 150.727814,
    stops: [
      { offset: "0", color: "rgb(255,120,27)", stopOpacity: 1 },
      { offset: "0.539652407", color: "rgb(255,184,27)", stopOpacity: 0.419607848 },
      { offset: "1", color: "rgb(255,197,27)", stopOpacity: 0 },
    ],
  },
  {
    id: "paint_linear_3",
    x1: 243.550766,
    y1: 201.739227,
    x2: 233.932144,
    y2: 214.12706,
    stops: [
      { offset: "0", color: "rgb(255,255,255)", stopOpacity: 0 },
      { offset: "1", color: "rgb(255,255,255)", stopOpacity: 1 },
    ],
  },
  {
    id: "paint_linear_4",
    x1: 268.954865,
    y1: 176.476593,
    x2: 244.550293,
    y2: 66.1128464,
    stops: [
      { offset: "0", color: "rgb(255,197,27)", stopOpacity: 1 },
      { offset: "0.432942301", color: "rgb(255,197,27)", stopOpacity: 0.486274511 },
      { offset: "1", color: "rgb(255,197,27)", stopOpacity: 0 },
    ],
  },
  {
    id: "paint_linear_5",
    x1: 259.895874,
    y1: 167.738556,
    x2: 256.752594,
    y2: 176.476624,
    stops: [
      { offset: "0", color: "rgb(255,255,255)", stopOpacity: 0 },
      { offset: "1", color: "rgb(255,255,255)", stopOpacity: 1 },
    ],
  },
  {
    id: "paint_linear_6",
    x1: 264.597961,
    y1: 121.494675,
    x2: 192.668884,
    y2: 27.9036713,
    stops: [
      { offset: "0", color: "rgb(213,242,32)", stopOpacity: 1 },
      { offset: "0.559511065", color: "rgb(213,242,32)", stopOpacity: 0.41568628 },
      { offset: "1", color: "rgb(213,242,32)", stopOpacity: 0 },
    ],
  },
  {
    id: "paint_linear_7",
    x1: 255.881821,
    y1: 111.21772,
    x2: 260.306976,
    y2: 121.494667,
    stops: [
      { offset: "0", color: "rgb(255,255,255)", stopOpacity: 0 },
      { offset: "1", color: "rgb(255,255,255)", stopOpacity: 1 },
    ],
  },
  {
    id: "paint_linear_8",
    x1: 225.454895,
    y1: 62.2226868,
    x2: 104.110504,
    y2: 18.631794,
    stops: [
      { offset: "0", color: "rgb(89,209,74)", stopOpacity: 1 },
      { offset: "1", color: "rgb(89,209,74)", stopOpacity: 0.301960796 },
    ],
  },
  {
    id: "paint_linear_9",
    x1: 225.45491,
    y1: 57.4977341,
    x2: 221.923157,
    y2: 55.0544777,
    stops: [
      { offset: "0", color: "rgb(255,255,255)", stopOpacity: 1 },
      { offset: "1", color: "rgb(255,255,255)", stopOpacity: 0 },
    ],
  },
  {
    id: "paint_linear_10",
    x1: 26.2078285,
    y1: 153.273804,
    x2: 122.871353,
    y2: 22.5820465,
    stops: [
      { offset: "0", color: "rgb(135,216,255)", stopOpacity: 0.301960796 },
      { offset: "1", color: "rgb(72,215,222)", stopOpacity: 1 },
    ],
  },
  {
    id: "paint_linear_11",
    x1: 122.871292,
    y1: 28.4944859,
    x2: 116.560753,
    y2: 43.8076401,
    stops: [
      { offset: "0", color: "rgb(255,255,255)", stopOpacity: 1 },
      { offset: "0.333134413", color: "rgb(255,255,255)", stopOpacity: 0.600000024 },
      { offset: "1", color: "rgb(255,255,255)", stopOpacity: 0 },
    ],
  },
  {
    id: "paint_linear_12",
    x1: 75.3841476,
    y1: 240.040222,
    x2: 18.9028893,
    y2: 87.267334,
    stops: [
      { offset: "0", color: "rgb(135,194,255)", stopOpacity: 0.721568644 },
      { offset: "1", color: "rgb(10,89,247)", stopOpacity: 1 },
    ],
  },
  {
    id: "paint_linear_13",
    x1: 47.143486,
    y1: 96.9150391,
    x2: 25.6435032,
    y2: 147.535873,
    stops: [
      { offset: "0", color: "rgb(255,255,255)", stopOpacity: 1 },
      { offset: "1", color: "rgb(255,255,255)", stopOpacity: 0 },
    ],
  },
]

const EXACT_MULTI_SEGMENT_PATHS: ExactMultiSegmentPath[] = [
  {
    d: "M233.383 203.394C236.106 199.235 241.685 198.071 245.843 200.794C250.001 203.517 251.165 209.096 248.442 213.254C242.494 222.338 235.394 230.617 227.334 237.874C223.641 241.2 217.95 240.902 214.624 237.208C211.298 233.514 211.596 227.824 215.29 224.498C222.198 218.277 228.285 211.18 233.383 203.394Z",
    fill: "paint_linear_0",
  },
  {
    d: "M245.843 200.794C250.001 203.517 251.165 209.096 248.442 213.254C242.494 222.338 235.394 230.617 227.334 237.874C223.641 241.2 217.95 240.902 214.624 237.208C211.298 233.514 211.596 227.824 215.29 224.498C222.198 218.277 228.285 211.18 233.383 203.394C236.106 199.235 241.685 198.071 245.843 200.794Z",
    stroke: "paint_linear_1",
    strokeWidth: 2,
  },
  {
    d: "M259.955 135.273C264.926 135.273 268.955 139.303 268.955 144.273C268.955 167.718 262.547 190.238 250.619 209.81C248.032 214.054 242.494 215.398 238.25 212.811C234.005 210.224 232.661 204.686 235.248 200.442C245.468 183.674 250.955 164.391 250.955 144.273C250.955 139.303 254.984 135.273 259.955 135.273Z",
    fill: "paint_linear_2",
  },
  {
    d: "M268.955 144.273C268.955 167.718 262.547 190.238 250.619 209.81C248.032 214.054 242.494 215.398 238.25 212.811C234.005 210.224 232.661 204.686 235.248 200.442C245.468 183.674 250.955 164.391 250.955 144.273C250.955 139.303 254.984 135.273 259.955 135.273C264.926 135.273 268.955 139.303 268.955 144.273Z",
    stroke: "paint_linear_3",
    strokeWidth: 2,
  },
  {
    d: "M250.612 97.4608C255.31 95.8367 260.435 98.3284 262.059 103.026C266.606 116.179 268.955 130.072 268.955 144.274C268.955 152.729 268.122 161.083 266.484 169.246C265.505 174.12 260.761 177.277 255.888 176.299C251.015 175.32 247.857 170.577 248.836 165.703C250.241 158.705 250.955 151.538 250.955 144.274C250.955 132.08 248.942 120.175 245.047 108.907C243.423 104.21 245.914 99.0849 250.612 97.4608Z",
    fill: "paint_linear_4",
  },
  {
    d: "M262.059 103.026C266.606 116.179 268.955 130.072 268.955 144.274C268.955 152.729 268.122 161.083 266.484 169.246C265.505 174.12 260.761 177.277 255.888 176.299C251.015 175.32 247.857 170.577 248.836 165.703C250.241 158.705 250.955 151.538 250.955 144.274C250.955 132.08 248.942 120.175 245.047 108.907C243.423 104.21 245.914 99.0849 250.612 97.4608C255.31 95.8367 260.435 98.3284 262.059 103.026Z",
    stroke: "paint_linear_5",
    strokeWidth: 2,
  },
  {
    d: "M143.929 18.6318C200.257 18.6318 249.176 56.3874 264.26 110.057C265.605 114.842 262.816 119.812 258.031 121.157C253.246 122.502 248.276 119.713 246.931 114.928C234.012 68.96 192.125 36.6318 143.929 36.6318C138.958 36.6318 134.929 32.6024 134.929 27.6318C134.929 22.6613 138.958 18.6318 143.929 18.6318Z",
    fill: "paint_linear_6",
  },
  {
    d: "M143.929 16.6318Q155.404 16.6318 166.515 18.6441Q175.899 20.3435 185.023 23.4783Q193.965 26.5506 202.264 30.8624L202.264 30.8625Q211.958 35.8998 220.774 42.6285Q229.024 48.9251 236.064 56.3663L236.064 56.3665Q242.943 63.6371 248.666 72.0005Q254.333 80.2811 258.59 89.2324L258.59 89.2325L258.59 89.233Q263.223 98.9771 266.185 109.516Q266.802 111.709 266.552 113.799Q266.303 115.889 265.188 117.876Q264.073 119.863 262.419 121.164Q260.765 122.466 258.572 123.082Q256.379 123.698 254.289 123.449Q252.199 123.2 250.212 122.085Q248.225 120.97 246.924 119.316Q245.622 117.662 245.006 115.469Q242.549 106.728 238.704 98.6482L238.704 98.6477Q235.189 91.263 230.514 84.4306Q225.771 77.4988 220.069 71.4742Q214.256 65.3312 207.445 60.1315Q200.108 54.5297 192.037 50.3456Q185.224 46.8143 177.889 44.2927Q170.33 41.6943 162.555 40.2886L162.555 40.2886Q153.392 38.6318 143.929 38.6318Q141.651 38.6318 139.706 37.8264Q137.761 37.0209 136.151 35.41Q134.54 33.7991 133.734 31.8546Q132.929 29.91 132.929 27.6318Q132.929 25.3537 133.734 23.4091Q134.54 21.4646 136.151 19.8537Q137.761 18.2427 139.706 17.4373Q141.651 16.6318 143.929 16.6318ZM264.26 110.057C249.176 56.3874 200.257 18.6318 143.929 18.6318C138.958 18.6318 134.929 22.6613 134.929 27.6318C134.929 32.6024 138.958 36.6318 143.929 36.6318C192.125 36.6318 234.012 68.96 246.931 114.928C248.276 119.713 253.246 122.502 258.031 121.157C262.816 119.812 265.605 114.842 264.26 110.057Z",
    fill: "paint_linear_7",
  },
  {
    d: "M143.929 18.6318C172.745 18.6318 200.087 28.4696 222.103 46.2153C225.973 49.3347 226.581 55.0006 223.462 58.8705C220.342 62.7404 214.676 63.3488 210.806 60.2295C191.961 45.0388 168.596 36.6318 143.929 36.6318C129.363 36.6318 115.219 39.5548 102.115 45.1541C97.5446 47.1072 92.256 44.9852 90.3029 40.4144C88.3498 35.8437 90.4718 30.555 95.0426 28.6019C110.372 22.0518 126.92 18.6318 143.929 18.6318Z",
    fill: "paint_linear_8",
  },
  {
    d: "M143.929 16.6318Q156.259 16.6318 168.141 18.9398L168.142 18.9399Q177.322 20.7231 186.235 23.884Q195.171 27.0533 203.444 31.4664Q213.934 37.0624 223.358 44.6582Q225.132 46.0879 226.14 47.9354Q227.148 49.7828 227.392 52.0479Q227.635 54.313 227.042 56.3325Q226.448 58.3519 225.019 60.1256Q223.589 61.8993 221.742 62.9078Q219.894 63.9163 217.629 64.1595Q215.364 64.4027 213.344 63.8095Q211.325 63.2163 209.551 61.7866Q201.586 55.3661 192.707 50.6766L192.706 50.6764Q186.051 47.1616 178.882 44.6191Q171.732 42.0834 164.369 40.6216Q154.346 38.6318 143.929 38.6318Q132.074 38.6318 120.796 41.1836L120.796 41.1837Q111.659 43.251 102.901 46.9933Q100.806 47.8884 98.7017 47.9118Q96.597 47.9352 94.4827 47.0869Q92.3684 46.2385 90.8637 44.7669Q89.3589 43.2952 88.4637 41.2003Q87.5686 39.1054 87.5452 37.0007Q87.5218 34.8961 88.3701 32.7818Q89.2185 30.6675 90.6901 29.1627Q92.1618 27.658 94.2567 26.7628Q105.084 22.1362 116.382 19.6225Q129.823 16.6318 143.929 16.6318ZM222.103 46.2153C200.087 28.4696 172.745 18.6318 143.929 18.6318C126.92 18.6318 110.372 22.0518 95.0426 28.6019C90.4718 30.555 88.3498 35.8437 90.3029 40.4144C92.256 44.9852 97.5446 47.1072 102.115 45.1541C115.219 39.5548 129.363 36.6318 143.929 36.6318C168.596 36.6318 191.961 45.0388 210.806 60.2295C214.676 63.3488 220.342 62.7404 223.462 58.8705C226.581 55.0006 225.973 49.3347 222.103 46.2153Z",
    fill: "paint_linear_9",
  },
  {
    d: "M111.532 22.893C116.332 21.6022 121.27 24.4471 122.56 29.2471C123.851 34.0471 121.006 38.9847 116.206 40.2755C86.3802 48.296 61.383 69.0766 47.802 96.888C40.6645 111.504 36.9028 127.61 36.9028 144.274C36.9028 149.244 32.8734 153.274 27.9028 153.274C22.9323 153.274 18.9028 149.244 18.9028 144.274C18.9028 124.858 23.295 106.053 31.6275 88.9896C47.48 56.5265 76.657 32.2713 111.532 22.893Z",
    fill: "paint_linear_10",
  },
  {
    d: "M111.013 20.9616Q113.213 20.37 115.3 20.6429Q117.387 20.9158 119.361 22.0531Q121.335 23.1904 122.617 24.8591Q123.9 26.5278 124.492 28.7277Q125.083 30.9277 124.81 33.0148Q124.538 35.1018 123.4 37.0757Q122.263 39.0497 120.594 40.3325Q118.926 41.6153 116.726 42.2069Q106.745 44.8907 97.6562 49.3795L97.6559 49.3796Q86.7845 54.7487 77.1883 62.7002Q68.3297 70.0405 61.393 78.8878Q54.565 87.5966 49.5992 97.7656Q44.7406 107.715 42.0889 118.222L42.0889 118.222Q38.9028 130.846 38.9028 144.274Q38.9028 146.552 38.0974 148.497Q37.2919 150.441 35.681 152.052Q34.0701 153.663 32.1256 154.468Q30.181 155.274 27.9028 155.274Q25.6246 155.274 23.6801 154.468Q21.7355 153.663 20.1247 152.052Q18.5138 150.441 17.7083 148.497Q16.9028 146.552 16.9028 144.274Q16.9028 128.304 20.6433 113.265Q23.8566 100.345 29.8303 88.112Q35.8369 75.8115 44.0988 65.2803Q52.4755 54.6029 63.1705 45.7442Q74.6026 36.275 87.5416 29.8322L87.5418 29.8322Q98.7153 24.2685 111.013 20.9616ZM122.56 29.2471C121.27 24.4471 116.332 21.6022 111.532 22.893C76.657 32.2713 47.48 56.5265 31.6275 88.9896C23.295 106.053 18.9028 124.858 18.9028 144.274C18.9028 149.244 22.9323 153.274 27.9028 153.274C32.8734 153.274 36.9028 149.244 36.9028 144.274C36.9028 127.61 40.6645 111.504 47.802 96.888C61.383 69.0766 86.3802 48.296 116.206 40.2755C121.006 38.9847 123.851 34.0471 122.56 29.2471Z",
    fill: "paint_linear_11",
  },
  {
    d: "M25.8173 102.973C27.4434 98.276 32.5694 95.7866 37.2664 97.4128C41.9635 99.039 44.4529 104.165 42.8267 108.862C38.9212 120.142 36.9028 132.063 36.9028 144.274C36.9028 175.241 49.9628 204.067 72.4189 224.363C76.1064 227.696 76.3939 233.387 73.061 237.075C69.7281 240.763 64.0368 241.05 60.3493 237.717C34.1529 214.04 18.9028 180.38 18.9028 144.274C18.9028 130.052 21.2581 116.141 25.8173 102.973Z",
    fill: "paint_linear_12",
  },
  {
    d: "M23.9273 102.319Q24.6727 100.166 26.07 98.5919Q27.4673 97.0179 29.5166 96.0226Q31.5659 95.0274 33.6669 94.9025L33.6669 94.9025Q35.768 94.7775 37.9208 95.5229Q40.0736 96.2682 41.6476 97.6655Q43.2216 99.0628 44.2168 101.112Q45.2121 103.161 45.337 105.262Q45.4619 107.364 44.7166 109.516Q42.386 116.248 40.9896 123.168Q38.9028 133.51 38.9028 144.274Q38.9028 156.705 41.6546 168.494L41.6546 168.494Q43.9244 178.218 48.0664 187.505Q52.3605 197.133 58.34 205.567L58.3401 205.567Q65.0036 214.965 73.7599 222.879Q75.4501 224.407 76.3526 226.309Q77.2551 228.21 77.3701 230.485Q77.485 232.76 76.7786 234.743Q76.0723 236.726 74.5447 238.416Q73.0171 240.106 71.1157 241.009Q69.2142 241.911 66.939 242.026Q64.6637 242.141 62.681 241.435Q60.6983 240.728 59.0082 239.201Q48.5336 229.734 40.5366 218.502L40.5365 218.502Q33.219 208.225 27.9759 196.471Q22.888 185.065 20.1379 173.12Q16.9028 159.07 16.9028 144.274Q16.9028 131.661 19.2834 119.515L19.2834 119.515Q20.9921 110.796 23.9273 102.319ZM37.2664 97.4128C32.5694 95.7866 27.4434 98.276 25.8173 102.973C21.2581 116.141 18.9028 130.052 18.9028 144.274C18.9028 180.38 34.1529 214.04 60.3493 237.717C64.0368 241.05 69.7281 240.763 73.061 237.075C76.3939 233.387 76.1064 227.696 72.4189 224.363C49.9628 204.067 36.9028 175.241 36.9028 144.274C36.9028 132.063 38.9212 120.142 42.8267 108.862C44.4529 104.165 41.9635 99.039 37.2664 97.4128Z",
    fill: "paint_linear_13",
  },
]

function renderExactMultiSegmentArrow(scale: number) {
  return (
    <g transform={`scale(${scale})`}>
      <path
        d="M14.3423 2.72888L3.19415 17.5587C1.8791 19.308 3.1272 21.8077 5.31571 21.8077L28.3843 21.8077C30.6127 21.8077 31.8491 19.2275 30.453 17.4907L18.5325 2.66088C17.4479 1.31151 15.3826 1.34502 14.3423 2.72888Z"
        fill="rgb(0,0,0)"
        fillOpacity={0.898039222}
        fillRule="evenodd"
        transform="matrix(0.743145,0.669131,-0.669131,0.743145,207.983,47.0181)"
      />
      <path
        d="M11.3115 0.450507Q12.2589 -0.809787 13.5208 -1.45273Q14.7828 -2.09567 16.3592 -2.12125Q17.9357 -2.14683 19.2179 -1.54518Q20.5 -0.943523 21.4878 0.28537L33.4083 15.1152Q34.0695 15.9378 34.425 16.8764Q34.7251 17.6688 34.8072 18.5439Q34.8858 19.3815 34.7543 20.1848L34.7542 20.1849Q34.6071 21.0835 34.1972 21.939Q33.7872 22.7946 33.179 23.4722Q32.6353 24.078 31.9331 24.5416Q31.1997 25.0259 30.394 25.2884Q29.4398 25.5994 28.3843 25.5994L5.31571 25.5994Q3.3226 25.5994 1.88087 24.7078Q0.439138 23.8162 -0.451216 22.033Q-1.34157 20.2498 -1.18793 18.5616Q-1.03429 16.8735 0.163347 15.2803L11.3115 0.450507ZM3.19415 17.5587L14.3423 2.72888C15.3826 1.34502 17.4479 1.31151 18.5325 2.66088L30.453 17.4907C31.8491 19.2275 30.6127 21.8077 28.3843 21.8077L5.31571 21.8077C3.1272 21.8077 1.8791 19.308 3.19415 17.5587Z"
        fill="rgb(255,255,255)"
        fillRule="evenodd"
        transform="matrix(0.743145,0.669131,-0.669131,0.743145,207.983,47.0181)"
      />
    </g>
  )
}

function renderExactMultiSegments(size: GaugeRingSize, gradientPrefix: string) {
  const scale =
    size === "Large" ? 1 : size === "Small" ? 136 / 288 : 88 / 288

  return (
    <>
      <defs>
        {EXACT_MULTI_SEGMENT_GRADIENTS.map((gradient) => (
          <linearGradient
            key={gradient.id}
            id={`${gradientPrefix}-${gradient.id}`}
            x1={gradient.x1}
            y1={gradient.y1}
            x2={gradient.x2}
            y2={gradient.y2}
            gradientUnits="userSpaceOnUse"
          >
            {gradient.stops.map((stop) => (
              <stop
                key={`${gradient.id}-${stop.offset}`}
                offset={stop.offset}
                stopColor={stop.color}
                stopOpacity={stop.stopOpacity}
              />
            ))}
          </linearGradient>
        ))}
      </defs>
      <g transform={`scale(${scale})`}>
        {EXACT_MULTI_SEGMENT_PATHS.map((path, index) => (
          <path
            key={`exact-multi-${index}`}
            d={path.d}
            fill={path.fill ? `url(#${gradientPrefix}-${path.fill})` : "none"}
            fillRule="evenodd"
            stroke={path.stroke ? `url(#${gradientPrefix}-${path.stroke})` : undefined}
            strokeWidth={path.strokeWidth}
          />
        ))}
      </g>
      {renderExactMultiSegmentArrow(scale)}
    </>
  )
}

function renderMultiSegments(
  _path: string,
  strokeWidth: number,
  segments: GaugeRingSegment[],
  center: number,
  radius: number,
  arcStartAngle: number,
  arcEndAngle: number,
) {
  const gap = 1.6
  const outlineStrokeWidth = Math.max(1.25, strokeWidth * 0.22)
  let offset = 0

  const segmentMeta = segments.map((segment, index) => {
    const visible = Math.max(segment.percentage - gap, 0)
    const segmentStartOffset = offset + gap / 2
    const segmentEndOffset = segmentStartOffset + visible
    const startAngle =
      arcStartAngle + (segmentStartOffset / 100) * (arcEndAngle - arcStartAngle)
    const endAngle =
      arcStartAngle + (segmentEndOffset / 100) * (arcEndAngle - arcStartAngle)
    const gradientStart = polarToCartesian(center, center, radius, startAngle)
    const gradientEnd = polarToCartesian(center, center, radius, endAngle)
    const colorPath = describeArc(center, center, radius, startAngle, endAngle)
    const outlineGradientId = `gauge-multi-outline-${index}-${segment.color.replace("#", "")}`
    offset += segment.percentage

    return {
      color: segment.color,
      colorPath,
      outlineGradientId,
      gradientStart,
      gradientEnd,
      originalIndex: index,
    }
  })

  const outlineNodes = segmentMeta.map((segment, index) => (
    <g key={`outline-${segment.color}-${index}`}>
      <defs>
        <linearGradient
          id={segment.outlineGradientId}
          gradientUnits="userSpaceOnUse"
          x1={segment.gradientStart.x}
          y1={segment.gradientStart.y}
          x2={segment.gradientEnd.x}
          y2={segment.gradientEnd.y}
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ArcPath
        path={segment.colorPath}
        stroke={`url(#${segment.outlineGradientId})`}
        strokeWidth={strokeWidth + outlineStrokeWidth * 2}
        opacity={0.95}
      />
    </g>
  ))

  const colorNodes = [...segmentMeta].reverse().map((segment, segIndex) => {
    const segData = segments[segment.originalIndex]
    const hasGradient = !!(segData.gradientStops && segData.gradientStops.length > 0)
    const colorGradientId = hasGradient
      ? `gauge-multi-color-${segment.originalIndex}-${segData.color.replace("#", "")}`
      : null

    return (
      <g key={`color-${segment.color}-${segIndex}`}>
        {hasGradient && colorGradientId ? (
          <defs>
            <linearGradient
              id={colorGradientId}
              gradientUnits="userSpaceOnUse"
              x1={segment.gradientEnd.x}
              y1={segment.gradientEnd.y}
              x2={segment.gradientStart.x}
              y2={segment.gradientStart.y}
            >
              {segData.gradientStops!.map((stop) => (
                <stop
                  key={stop.offset}
                  offset={stop.offset}
                  stopColor={stop.color}
                  stopOpacity={stop.stopOpacity ?? 1}
                />
              ))}
            </linearGradient>
          </defs>
        ) : null}
        <ArcPath
          path={segment.colorPath}
          stroke={
            hasGradient && colorGradientId
              ? `url(#${colorGradientId})`
              : segment.color
          }
          strokeWidth={strokeWidth}
        />
      </g>
    )
  })

  return [...outlineNodes, ...colorNodes]
}

function renderBottomContent(
  类型: GaugeRingType,
  标签: string | undefined,
  左值: string | undefined,
  右值: string | undefined,
) {
  if (类型 === "Progress") return null

  if ((类型 === "Line" || 类型 === "Double Data") && 左值 && 右值) {
    return (
      <div className="hm-gauge-ring__bottom-row">
        <span>{左值}</span>
        <span>{右值}</span>
      </div>
    )
  }

  if (标签) {
    return <div className="hm-gauge-ring__bottom-label">{标签}</div>
  }

  return null
}

function GaugeRing({
  类型 = "Default",
  尺寸 = "Large",
  数值,
  标签,
  说明,
  左值,
  右值,
  进度,
  分段,
  className,
  style,
  ...props
}: GaugeRingProps) {
  const uniqueId = useId().replace(/:/g, "")
  const config = SIZE_CONFIG[尺寸]
  const defaults = VARIANT_DEFAULTS[类型][尺寸]
  const primaryValue = String(数值 ?? defaults.数值)
  const subtitle = 说明 ?? defaults.说明
  const bottomLabel = 标签 ?? defaults.标签
  const leftValue = 左值 !== undefined ? String(左值) : defaults.左值
  const rightValue = 右值 !== undefined ? String(右值) : defaults.右值
  const progress = clampProgress(进度, defaults.进度 ?? 84)
  const multiSegments =
    分段 ??
    (尺寸 === "Small" || 尺寸 === "Mini"
      ? DEFAULT_SEGMENTS_SMALL_MINI
      : DEFAULT_SEGMENTS)

  const isDefault = 类型 === "Default"
  const isProgress = 类型 === "Progress"
  const isLine = 类型 === "Line"
  const isDouble = 类型 === "Double Data"
  const isMulti = 类型 === "Multi Segment"
  const gradientStops = isLine ? LINE_GRADIENT_STOPS[尺寸] : DEFAULT_GRADIENT_STOPS
  const gradientId = `gauge-gradient-${uniqueId}-${类型.replace(/\s+/g, "-")}-${尺寸}`
  const exactMultiGradientPrefix = `gauge-multi-exact-${uniqueId}-${尺寸}`

  const center = config.container / 2
  const shortArcAngleDelta =
    isLine || isDouble
      ? 尺寸 === "Large"
        ? LARGE_SHORT_ARC_ANGLE_DELTA
        : 尺寸 === "Small"
          ? SMALL_SHORT_ARC_ANGLE_DELTA
          : 0
      : 0
  const arcStartAngle = ARC_START_ANGLE + shortArcAngleDelta
  const arcEndAngle = ARC_END_ANGLE - shortArcAngleDelta
  const arcPath = describeArc(
    center,
    center,
    config.radius,
    arcStartAngle,
    arcEndAngle,
  )

  const showRightArrow = isMulti
  const showArrow = isDefault || isLine || (isMulti && !!分段)
  const mainFontSize = isDefault ? config.defaultMainSize : config.standardMainSize
  const mainLineHeight = isDefault ? config.defaultMainLine : config.standardMainLine

  const rootStyle = {
    width: config.container,
    height: config.container,
    "--hm-gauge-main-top": `${config.mainTop}px`,
    "--hm-gauge-main-size": `${mainFontSize}px`,
    "--hm-gauge-main-line": `${mainLineHeight}px`,
    "--hm-gauge-subtitle-size": `${config.subtitleSize}px`,
    "--hm-gauge-subtitle-line": `${config.subtitleLine}px`,
    "--hm-gauge-subtitle-gap": `${config.subtitleGap}px`,
    "--hm-gauge-bottom-label-size": `${config.bottomLabelSize}px`,
    "--hm-gauge-bottom-label-line": `${config.bottomLabelLine}px`,
    "--hm-gauge-bottom-label-bottom": `${config.bottomLabelBottom}px`,
    "--hm-gauge-bottom-row-size": `${config.bottomRowSize}px`,
    "--hm-gauge-bottom-row-line": `${config.bottomRowLine}px`,
    "--hm-gauge-bottom-row-bottom": `${config.bottomRowBottom}px`,
    "--hm-gauge-arrow-top": `${config.arrowTop}px`,
    "--hm-gauge-arrow-left": `${config.arrowLeft}px`,
    "--hm-gauge-arrow-right": `${config.arrowRight}px`,
    "--hm-gauge-arrow-size": `${config.arrowSize}px`,
    "--hm-gauge-runner-bottom": `${config.runnerBottom}px`,
    ...style,
  } as CSSProperties

  return (
    <div
      className={cn(
        "hm-gauge-ring",
        `hm-gauge-ring--${尺寸}`,
        `hm-gauge-ring--${类型.replace(/\s+/g, "-")}`,
        className,
      )}
      style={rootStyle}
      {...props}
    >
      <svg
        className="hm-gauge-ring__svg"
        viewBox={`0 0 ${config.container} ${config.container}`}
        width={config.container}
        height={config.container}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0%"
            y1="82%"
            x2="100%"
            y2="10%"
          >
            {gradientStops.map((stop) => (
              <stop
                key={`${gradientId}-${stop.offset}`}
                offset={stop.offset}
                stopColor={stop.color}
              />
            ))}
          </linearGradient>
          <filter
            id={`gauge-glow-${尺寸}`}
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation={尺寸 === "Large" ? 6 : 3} />
          </filter>
        </defs>

        {isDefault && 尺寸 === "Large" ? (
            <ArcPath
              path={arcPath}
              stroke={`url(#${gradientId})`}
              strokeWidth={config.stroke + 4}
              opacity={0.35}
              filter={`url(#gauge-glow-${尺寸})`}
          />
        ) : null}

        {isDefault || isLine ? (
          <ArcPath
            path={arcPath}
            stroke={`url(#${gradientId})`}
            strokeWidth={config.stroke}
          />
        ) : null}

        {isDouble ? (
          <>
            <ArcPath
              path={arcPath}
              stroke="rgba(250, 185, 181, 0.95)"
              strokeWidth={config.stroke}
            />
            <ArcPath
              path={arcPath}
              stroke="#F7453E"
              strokeWidth={config.stroke}
              dasharray={`${progress} ${100 - progress}`}
              dashoffset={-(100 - progress)}
            />
          </>
        ) : null}

        {isProgress ? (
          <>
            <ArcPath
              path={arcPath}
              stroke="rgba(220, 242, 175, 0.95)"
              strokeWidth={config.stroke}
            />
            <ArcPath
              path={arcPath}
              stroke="#B6E60F"
              strokeWidth={config.stroke}
              dasharray={`${progress} ${100 - progress}`}
              dashoffset={-(100 - progress)}
            />
          </>
        ) : null}

        {isMulti
          ? 分段
            ? renderMultiSegments(
              arcPath,
              config.stroke,
              multiSegments,
              center,
              config.radius,
              arcStartAngle,
              arcEndAngle,
            )
            : renderExactMultiSegments(尺寸, exactMultiGradientPrefix)
          : null}
      </svg>

      {showArrow ? (
        <div
          className={cn(
            "hm-gauge-ring__arrow",
            showRightArrow
              ? "hm-gauge-ring__arrow--right"
              : "hm-gauge-ring__arrow--left",
          )}
        >
          <ArrowBadge size={config.arrowSize} />
        </div>
      ) : null}

      <div className="hm-gauge-ring__center">
        <div className="hm-gauge-ring__value">{primaryValue}</div>
        {subtitle ? (
          <div className="hm-gauge-ring__subtitle">{subtitle}</div>
        ) : null}
      </div>

      {isProgress ? (
        <div className="hm-gauge-ring__runner">
          <RunBadge size={config.runnerSize} />
        </div>
      ) : (
        renderBottomContent(类型, bottomLabel, leftValue, rightValue)
      )}
    </div>
  )
}

export { GaugeRing, gaugeRingSizes, gaugeRingTypes }
export type {
  GaugeRingProps,
  GaugeRingSegment,
  GaugeRingSegmentGradientStop,
  GaugeRingSize,
  GaugeRingType,
}
export default GaugeRing
