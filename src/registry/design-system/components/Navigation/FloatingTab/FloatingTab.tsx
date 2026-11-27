import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  MouseEvent,
  ReactNode,
} from "react"
import { useState } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"
import defaultCoverAsset from "@/registry/design-system/assets/pages/mine-zhibanji-page/album.png"
const defaultCover = (defaultCoverAsset as unknown as { src: string }).src

import {
  floatingTabCounts,
  floatingTabDefaultActivation,
  floatingTabLegacyCounts,
  floatingTabLandOptions,
  floatingTabLayouts,
  floatingTabMaterials,
  floatingTabStates,
  floatingTabTransparencyOptions,
  floatingTabActivationOptions,
  floatingTabColorModes,
} from "./floating-tab.constants"
import "./floating-tab.css"

export type FloatingTabCount = (typeof floatingTabCounts)[number]
export type FloatingTabLegacyCount = (typeof floatingTabLegacyCounts)[number]
export type FloatingTabLand = (typeof floatingTabLandOptions)[number]
export type FloatingTabMaterial = (typeof floatingTabMaterials)[number]
export type FloatingTabTransparency = (typeof floatingTabTransparencyOptions)[number]
export type FloatingTabState = (typeof floatingTabStates)[number]
export type FloatingTabLayout = (typeof floatingTabLayouts)[number]
export type FloatingTabActivation = (typeof floatingTabActivationOptions)[number]
export type FloatingTabColorMode = (typeof floatingTabColorModes)[number]

type FloatingTabButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children" | "disabled" | "onClick" | "type"
>

export interface FloatingTabItem {
  key: string
  label: string
  icon: ReactNode
  activeIcon?: ReactNode
  disabled?: boolean
  onSelect?: (event: MouseEvent<HTMLButtonElement>) => void
  buttonProps?: FloatingTabButtonProps
}

export type FloatingTabProps = ComponentPropsWithoutRef<"nav"> & {
  items?: FloatingTabItem[]
  activeKey?: string
  defaultActiveKey?: string
  onActiveKeyChange?: (key: string, item: FloatingTabItem) => void
  layout?: FloatingTabLayout
  /** Pixso DSL `个数`。该属性决定组件结构、尺寸和可见 tab 槽位。 */
  个数?: FloatingTabCount
  /**
   * @deprecated 旧实现错误使用了 `数量`；请改用 Pixso 原始属性 `个数`。
   * 旧的 `1+bar` / `多+bar` 同样会映射到对应的音乐变体。
   */
  数量?: FloatingTabCount | FloatingTabLegacyCount
  land?: FloatingTabLand
  材质?: FloatingTabMaterial
  通透度?: FloatingTabTransparency
  状态?: FloatingTabState
  激活?: readonly FloatingTabActivation[] | boolean
  文本?: boolean
  歌曲标题?: string
  封面?: string
  onPlayToggle?: () => void
  onNext?: () => void
  onPrev?: () => void
  "Color Mode"?: FloatingTabColorMode
}

/**
 * Standard-tier material `Light/Blur/FLOATING_THIN` layer classes rendered as child elements.
 * Each layer carries its own `mix-blend-mode`, which native CSS cannot stack on a single element.
 * `floating-thin-effect-2` is the only layer with `backdrop-filter`; it is applied to the glass
 * surface element itself instead of a child to avoid stacking-context issues.
 */
const standardMaterialLayerClassNames = [
  "hm-material-style-layer-floating-thin-fill-1",
  "hm-material-style-layer-floating-thin-fill-2",
  "hm-material-style-layer-floating-thin-effect-1",
  "hm-material-style-layer-floating-thin-effect-3",
  "hm-material-style-layer-floating-thin-effect-4",
  "hm-material-style-layer-floating-thin-effect-5",
  "hm-material-style-layer-floating-thin-effect-6",
  "hm-material-style-layer-floating-thin-effect-7",
  "hm-material-style-layer-floating-thin-effect-8",
] as const

function getPreviewItems(count: number): FloatingTabItem[] {
  return Array.from({ length: count }, (_, index) => ({
    key: `floating-tab-${index + 1}`,
    label: "Tab",
    icon: <HMSymbolIcon name="person_crop_circle_fill_1" size={24} />,
  }))
}

function resolveLayout(layout?: FloatingTabLayout, land?: FloatingTabLand): FloatingTabLayout {
  void land

  if (layout) return layout
  return "port"
}

const legacyCountMap: Record<FloatingTabLegacyCount, FloatingTabCount> = {
  "1+bar": "1+音乐",
  "多+bar": "多+音乐",
}

function resolveCountVariant(
  个数: FloatingTabCount | undefined,
  数量: FloatingTabCount | FloatingTabLegacyCount | undefined,
): FloatingTabCount {
  if (个数) return 个数
  if (数量 === "1+bar" || 数量 === "多+bar") return legacyCountMap[数量]
  return 数量 ?? "3"
}

function resolveCount(v: FloatingTabCount): {
  count: number
  mode: "normal" | "expanded" | "collapsed"
} {
  if (v === "1+音乐") return { count: 1, mode: "expanded" }
  if (v === "多+音乐") return { count: 4, mode: "collapsed" }
  return { count: Number(v), mode: "normal" }
}

function resolveItems(items: FloatingTabItem[] | undefined, count: number) {
  if (items?.length) return items.slice(0, count)
  return getPreviewItems(count)
}

function resolveInitialActiveKey(items: FloatingTabItem[], defaultActiveKey: string | undefined) {
  if (defaultActiveKey && items.some((item) => item.key === defaultActiveKey)) return defaultActiveKey
  return items[0]?.key
}

function getRenderableActiveKey(items: FloatingTabItem[], candidate?: string) {
  if (candidate && items.some((item) => item.key === candidate)) return candidate
  return items[0]?.key
}

function FloatingTabButton({
  active,
  item,
  onSelect,
  showLabel,
}: {
  active: boolean
  item: FloatingTabItem
  onSelect: (item: FloatingTabItem, event: MouseEvent<HTMLButtonElement>) => void
  showLabel: boolean
}) {
  const { activeIcon, buttonProps, disabled, icon, label } = item
  return (
    <button
      aria-current={active ? "page" : undefined}
      aria-label={label}
      className="pixso-floating-tab__item"
      data-active={active ? "true" : "false"}
      disabled={disabled}
      onClick={(event) => onSelect(item, event)}
      title={label}
      type="button"
      {...buttonProps}
    >
      <span className="pixso-floating-tab__icon" aria-hidden="true">
        {active ? activeIcon ?? icon : icon}
      </span>
      {showLabel ? <span className="pixso-floating-tab__label">{label}</span> : null}
    </button>
  )
}

/* ── Music expansion bar — 独立底板: 264×56, radius=100, pad=(6,6,14,6), gap=10 ── */

function MusicExpandBar({
  歌曲标题 = "Espressos",
  封面,
  transparency,
  onPlayToggle,
  onNext,
  onPrev,
}: {
  歌曲标题?: string
  封面?: string
  transparency?: string
  onPlayToggle?: () => void
  onNext?: () => void
  onPrev?: () => void
}) {
  return (
    <div
      className="pixso-floating-tab__music-pill hm-material-style-layer-floating-thin-effect-2"
      data-transparency={transparency}
    >
      {standardMaterialLayerClassNames.map((layerClassName) => (
        <div className={cn("hm-material-style-layer", layerClassName)} key={layerClassName} />
      ))}
      <div className="pixso-floating-tab__music-inner">
        <img
          className="pixso-floating-tab__music-cover"
          src={封面 ?? defaultCover}
          alt=""
        />
        <span className="pixso-floating-tab__music-title">{歌曲标题}</span>
        <div className="pixso-floating-tab__music-ctls">
          <button type="button" onClick={onPrev} aria-label="上一首">
            <HMSymbolIcon name="backward_end_fill" size={22} />
          </button>
          <button type="button" onClick={onPlayToggle} aria-label="播放">
            <HMSymbolIcon name="play_fill" size={22} />
          </button>
          <button type="button" onClick={onNext} aria-label="下一首">
            <HMSymbolIcon name="forward_end_fill" size={22} />
          </button>
        </div>
      </div>
    </div>
  )
}

export function FloatingTab({
  activeKey,
  className,
  defaultActiveKey,
  items,
  land = "OFF",
  layout,
  onActiveKeyChange,
  个数,
  数量,
  材质 = "Floating_Thin",
  通透度 = "标准",
  状态 = "默认",
  激活 = floatingTabDefaultActivation,
  文本 = true,
  歌曲标题 = "Espressos",
  封面,
  onPlayToggle,
  onNext,
  onPrev,
  "Color Mode": colorMode = "Light",
  ...props
}: FloatingTabProps) {
  const resolvedLayout = resolveLayout(layout, land)
  const resolvedCountVariant = resolveCountVariant(个数, 数量)
  const { count: resolvedCount, mode } = resolveCount(resolvedCountVariant)
  const resolvedItems = resolveItems(items, resolvedCount)
  const [uncontrolledActiveKey, setUncontrolledActiveKey] = useState(() =>
    resolveInitialActiveKey(resolvedItems, defaultActiveKey),
  )

  const dslActiveIndex =
    typeof 激活 === "boolean" ? (激活 ? 0 : -1) : 激活.findIndex((value) => value === "ON")
  const dslActiveKey = dslActiveIndex >= 0 ? resolvedItems[dslActiveIndex]?.key : undefined
  const renderableActiveKey = getRenderableActiveKey(
    resolvedItems,
    activeKey ?? uncontrolledActiveKey ?? dslActiveKey,
  )

  const handleSelect = (item: FloatingTabItem, event: MouseEvent<HTMLButtonElement>) => {
    if (activeKey === undefined) setUncontrolledActiveKey(item.key)
    item.onSelect?.(event)
    onActiveKeyChange?.(item.key, item)
  }

  return (
    <div
      className={cn(
        "pixso-floating-tab-container",
        `pixso-floating-tab-container--${colorMode.toLowerCase()}`,
        c2dClass("FloatingTab", { 个数: resolvedCountVariant, land, 材质, 通透度, 状态, "Color Mode": colorMode, 文本: 文本 ? "true" : "false" }),
        className,
      )}
      data-count={resolvedCountVariant}
      data-color-mode={colorMode}
    >
      {mode === "expanded" ? (
        /* Pixso 个数=1+音乐: 56×56 tab pill + 264×56 展开 bar */
        <div className="pixso-floating-tab-row">
          <div className="pixso-floating-tab__music-tab">
            <div
              className="pixso-floating-tab__music-tab-surface hm-material-style-layer-floating-thin-effect-2"
              data-transparency={通透度}
            >
              {standardMaterialLayerClassNames.map((layerClassName) => (
                <div className={cn("hm-material-style-layer", layerClassName)} key={layerClassName} />
              ))}
              {resolvedItems.map((item) => (
                <FloatingTabButton active={item.key === renderableActiveKey} item={item} key={item.key} onSelect={handleSelect} showLabel={false} />
              ))}
            </div>
          </div>
          <MusicExpandBar 歌曲标题={歌曲标题} 封面={封面} onPlayToggle={onPlayToggle} onNext={onNext} onPrev={onPrev} transparency={通透度} />
        </div>
      ) : mode === "collapsed" ? (
        /* Pixso 个数=多+音乐: 4 tabs + 56×56 折叠音乐按钮 */
        <div className="pixso-floating-tab-row">
          <nav
            aria-label="Floating tab navigation"
            className="pixso-floating-tab coll-tab-bar"
            data-count="4"
            data-layout="port"
            data-text-visible="true"
          >
            <div
              className="pixso-floating-tab__surface coll-tab-bar__surface hm-material-style-layer-floating-thin-effect-2"
              data-transparency={通透度}
            >
              {standardMaterialLayerClassNames.map((layerClassName) => (
                <div className={cn("hm-material-style-layer", layerClassName)} key={layerClassName} />
              ))}
              <div className="pixso-floating-tab__rail coll-tab-bar__rail">
                {resolvedItems.map((item) => (
                  <FloatingTabButton active={item.key === renderableActiveKey} item={item} key={item.key} onSelect={handleSelect} showLabel={true} />
                ))}
              </div>
            </div>
          </nav>

          {/* 折叠态音乐按钮: 56×56, 三层叠加 */}
          <div
            className="pixso-floating-tab__music-collapsed hm-material-style-layer-floating-thin-effect-2"
            data-transparency={通透度}
          >
            {standardMaterialLayerClassNames.map((layerClassName) => (
              <div className={cn("hm-material-style-layer", layerClassName)} key={layerClassName} />
            ))}
            {/* L1 (底): album image 56×56 */}
            <img className="pixso-floating-tab__music-collapsed-img" src={封面 ?? defaultCover} alt="" />
            {/* L2 (中): inner ring rgba(255,255,255,0.1) 2px + L3 (顶): progress arc rgba(255,255,255,1) 2px */}
            <svg className="pixso-floating-tab__music-collapsed-ring" width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
              {/* L2: inner ring rgba(255,255,255,0.1) */}
              <circle cx="28" cy="28" r="27" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
              {/* L3: progress arc — 75% from top, ending at left */}
              <circle
                cx="28" cy="28" r="27" fill="none" stroke="rgba(255,255,255,1)"
                strokeWidth="2" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 27 * 0.75} ${2 * Math.PI * 27 * 0.25}`}
                strokeDashoffset={0}
              />
            </svg>
            <button type="button" className="pixso-floating-tab__music-collapsed-btn" onClick={onPlayToggle} aria-label="展开音乐" />
          </div>
        </div>
      ) : (
        /* 普通变体: tab bar */
        <nav
          aria-label="Floating tab navigation"
          className="pixso-floating-tab"
          data-count={String(resolvedCount)}
          data-layout={resolvedLayout}
          data-land={land}
          data-material={材质}
          data-transparency={通透度}
          data-state={状态}
          data-text-visible={文本 ? "true" : "false"}
          {...props}
        >
          <div className="pixso-floating-tab__surface hm-material-style-layer-floating-thin-effect-2">
            {standardMaterialLayerClassNames.map((layerClassName) => (
              <div className={cn("hm-material-style-layer", layerClassName)} key={layerClassName} />
            ))}
            <div
              className="pixso-floating-tab__rail"
              style={{ gridTemplateColumns: `repeat(${resolvedCount}, minmax(0, 1fr))` }}
            >
              {resolvedItems.map((item) => (
                <FloatingTabButton
                  active={item.key === renderableActiveKey}
                  item={item}
                  key={item.key}
                  onSelect={handleSelect}
                  showLabel={文本}
                />
              ))}
            </div>
          </div>
        </nav>
      )}

      {/* Aibottombar */}
      <div className="pixso-floating-tab__bottombar" aria-hidden="true">
        <div className="pixso-floating-tab__bottombar-pill" />
      </div>
    </div>
  )
}
