import { useEffect, useState } from "react"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"
import spectrumImageAsset from "./assets/spectrum.png"
const spectrumImage = (spectrumImageAsset as unknown as { src: string }).src
import "./color-picker.css"

const colorPickerTypes = ["Grid", "Spectrum", "Sliders", "Field"] as const
type ColorPickerType = (typeof colorPickerTypes)[number]

export interface ColorPickerProps {
  /** Pixso component-set variant property. */
  "属性 1"?: ColorPickerType
  className?: string
}

const tabsByType: Record<ColorPickerType, string[]> = {
  Grid: ["网格", "光谱", "滑块"],
  Spectrum: ["网格", "光谱", "滑块"],
  Sliders: ["网格", "光谱", "滑块"],
  Field: ["网格", "色盘", "滑块"],
}

function CheckerBar() {
  return <div className="color-picker__checker-bar" />
}

function RangeBar({ kind = "cyan", value = 72 }: { kind?: string; value?: number }) {
  return (
    <div className={cn("color-picker__range", `color-picker__range--${kind}`)}>
      <span className="color-picker__range-thumb" style={{ left: `${value}%` }} />
    </div>
  )
}

function Swatches() {
  return (
    <div className="color-picker__swatches" aria-label="收藏颜色">
      <button className="color-picker__swatch color-picker__swatch--selected" aria-label="当前颜色" />
      <button className="color-picker__swatch color-picker__swatch--orange" aria-label="橙色" />
      <button className="color-picker__swatch color-picker__swatch--green" aria-label="绿色" />
      <button className="color-picker__swatch color-picker__swatch--red" aria-label="红色" />
      <button type="button" className="color-picker__swatch color-picker__swatch--add" aria-label="添加颜色">
        <HMSymbolIcon name="plus" size={24} />
      </button>
      {Array.from({ length: 13 }, (_, index) => <button key={index} className="color-picker__swatch color-picker__swatch--empty" aria-label={`空色板 ${index + 1}`} />)}
    </div>
  )
}

function GridCanvas() {
  // Pixso node 13:1: each column keeps its hue through all value steps.
  // A generic HSL lightness scale turns the lower color rows black, so the
  // original 13 × 10 palette is represented as discrete design values.
  const palette = [
    ["#F5F5F5", "#C8EDF7", "#CAE0FA", "#D2D5F5", "#E1CFF1", "#F3CAE5", "#F8CFCE", "#FFE0C8", "#FFE9C8", "#FFF0CB", "#EFF9CF", "#D9F1D5", "#C8EEF0"],
    ["#E2E2E2", "#A9DDF1", "#ABD0F4", "#C0C8EC", "#D0B1EB", "#EEA9D2", "#F5B0B2", "#FFD1A7", "#FFD8A7", "#FFE6AB", "#DEF4AE", "#C6E9C2", "#AFE5E8"],
    ["#D0D0D0", "#83CBE6", "#89B9EA", "#9FADE3", "#BC8FE1", "#E77CB9", "#F59396", "#FFB97B", "#FFC77F", "#FFDB83", "#C8E977", "#A4DFA5", "#7AD6DD"],
    ["#BDBDBD", "#5BB9DF", "#619FEB", "#8294E4", "#A76BDD", "#E852A3", "#F9787B", "#FFA35E", "#FFB244", "#FFD565", "#B1DD50", "#86D688", "#57CBD6"],
    ["#A9A9A9", "#35A9DD", "#3E8EED", "#637EE0", "#984BDA", "#E72B8B", "#FA5658", "#FF8D35", "#FF9B20", "#FFCA40", "#9DD72B", "#68CE6C", "#37C1CF"],
    ["#969696", "#00A5E7", "#187DFA", "#455EE0", "#8D24DE", "#E90072", "#FF3135", "#FF7B00", "#FF8B00", "#FFC000", "#91CF00", "#43C944", "#13B7C7"],
    ["#808080", "#0993C7", "#0E70D8", "#394ECD", "#7C20C5", "#D90063", "#E6292A", "#E96800", "#E37A00", "#E3AA00", "#7EC000", "#3BB940", "#0CADB6"],
    ["#686868", "#0A80B0", "#0A63BE", "#3344B8", "#7020AE", "#BD0058", "#CB2928", "#CF5900", "#CA6900", "#C79400", "#6DAB00", "#32A33D", "#009FA8"],
    ["#4D4D4D", "#096E99", "#0755A6", "#353D9F", "#672098", "#A20051", "#B32323", "#B54D00", "#B15900", "#AE8100", "#5D9900", "#2E8B38", "#008F98"],
    ["#1B1B1B", "#076F8E", "#03489A", "#34398A", "#5D1E84", "#890047", "#A01D1C", "#9D4300", "#9B4D00", "#967000", "#4F8400", "#297A32", "#007F87"],
  ]

  return (
    <div className="color-picker__canvas color-picker__canvas--grid">
      <div className="color-picker__grid-palette" aria-hidden="true">
        {palette.flatMap((row, rowIndex) => row.map((color, columnIndex) => (
          <span
            key={`${rowIndex}-${columnIndex}`}
            style={{ backgroundColor: color }}
          />
        )))}
      </div>
      <span className="color-picker__canvas-cursor" />
    </div>
  )
}

function SpectrumCanvas() {
  return (
    <div className="color-picker__canvas color-picker__canvas--spectrum">
      <img className="color-picker__spectrum-image" src={spectrumImage} alt="" aria-hidden="true" />
      <span className="color-picker__canvas-cursor" />
    </div>
  )
}

function FieldCanvas() {
  return <div className="color-picker__canvas color-picker__canvas--field"><span className="color-picker__canvas-cursor" /></div>
}

function SliderPanel() {
  return (
    <div className="color-picker__slider-panel">
      <label>色相<RangeBar kind="hue" value={55} /><output>360</output></label>
      <label>饱和度<RangeBar value={96} /><output>100</output></label>
      <label>明度<RangeBar kind="dark" value={96} /><output>100</output></label>
    </div>
  )
}

function ColorPicker({ "属性 1": type = "Grid", className }: ColorPickerProps) {
  const defaultTab = type === "Field" ? "色盘" : type === "Grid" ? "网格" : type === "Spectrum" ? "光谱" : "滑块"
  const [activeTab, setActiveTab] = useState(defaultTab)
  const tabs = tabsByType[type]
  const isField = type === "Field"

  useEffect(() => {
    setActiveTab(defaultTab)
  }, [defaultTab])

  return (
    <section className={cn("color-picker", `color-picker--${type.toLowerCase()}`, className)} aria-label="Color Picker">
      <header className="color-picker__header">
        <h2>色彩</h2>
        <button type="button" className="color-picker__close" aria-label="关闭">
          <HMSymbolIcon name="xmark" size={18} />
        </button>
      </header>
      <div className="color-picker__tabs" role="tablist">
        {tabs.map((tab) => <button key={tab} role="tab" aria-selected={activeTab === tab} className={cn({ "is-active": activeTab === tab })} onClick={() => setActiveTab(tab)}>{tab}</button>)}
      </div>
      {type === "Grid" && <GridCanvas />}
      {type === "Spectrum" && <SpectrumCanvas />}
      {type === "Sliders" && <SliderPanel />}
      {isField && <FieldCanvas />}
      {type === "Field" && (
        <div className="color-picker__field-hue">
          <span>色相</span>
          <RangeBar kind="hue" value={55} />
          <output>360</output>
        </div>
      )}
      <div className="color-picker__opacity">
        <span>不透明度</span>
        <CheckerBar />
        <RangeBar value={95.5} />
        <output>100</output>
      </div>
      <div className="color-picker__value-row">
        <span className="color-picker__current-color" />
        <button type="button" className="color-picker__eyedropper" aria-label="吸管">
          <HMSymbolIcon name="paintbrush" size={24} />
        </button>
        <span className="color-picker__hex">Hex: # <b>20A7CF</b></span>
      </div>
      <div className="color-picker__favorites-label">{isField ? "色相" : "收藏"}</div>
      <Swatches />
      <div className="color-picker__pager"><i /><i /><i /><i /></div>
    </section>
  )
}

export { ColorPicker, colorPickerTypes }
export type { ColorPickerType }
