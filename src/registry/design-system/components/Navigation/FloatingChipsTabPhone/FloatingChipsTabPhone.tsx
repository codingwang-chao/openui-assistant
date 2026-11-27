import type { HTMLAttributes, ReactNode } from "react"
import { useState } from "react"

import { HMSymbolIcon, type HMSymbolIconName } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./floating-chips-tab-phone.css"

const floatingChipsTabPhoneMaterials = [
  "标准",
  "强",
  "降档",
  "弱",
] as const

const floatingChipsTabPhoneTypes = ["tab", "tab with icon", "icontab"] as const
const floatingChipsTabPhoneStates = ["activated", "enable"] as const

type FloatingChipsTabPhoneMaterial =
  (typeof floatingChipsTabPhoneMaterials)[number]
type FloatingChipsTabPhoneType = (typeof floatingChipsTabPhoneTypes)[number]
type FloatingChipsTabPhoneState =
  (typeof floatingChipsTabPhoneStates)[number]

export interface FloatingChipsTabPhoneProps
  extends HTMLAttributes<HTMLDivElement> {
  items?: FloatingChipsTabPhoneItem[]
  activeKey?: string
  defaultActiveKey?: string
  onActiveKeyChange?: (key: string, item: FloatingChipsTabPhoneItem) => void
  通透度?: FloatingChipsTabPhoneMaterial
  类型?: FloatingChipsTabPhoneType
  num?: boolean
  icon?: boolean
  状态?: FloatingChipsTabPhoneState
}

export interface FloatingChipsTabPhoneItem {
  key: string
  label: string
  icon?: HMSymbolIconName | ReactNode
  /** 选中态图标；未设置时回退到 `icon` */
  activeIcon?: HMSymbolIconName | ReactNode
  numValue?: string
  disabled?: boolean
}

function MoreIcon() {
  return <HMSymbolIcon name="dot_grid_2x2" size={24} aria-hidden />
}

function renderIcon(icon: FloatingChipsTabPhoneItem["icon"]) {
  if (typeof icon === "string") {
    return <HMSymbolIcon name={icon} size={16} aria-hidden />
  }

  return icon
}

function FloatingChip({
  active,
  state,
  icon,
  activeIcon,
  label,
  numValue,
  disabled,
  onSelect,
}: {
  active: boolean
  state?: FloatingChipsTabPhoneState
  icon?: ReactNode
  activeIcon?: ReactNode
  label: string
  numValue?: string
  disabled?: boolean
  onSelect?: () => void
}) {
  const resolvedState = state ?? (active ? "activated" : "enable")
  const isActivated = resolvedState === "activated"
  const resolvedIcon = isActivated ? (activeIcon ?? icon) : icon
  const showIcon = Boolean(resolvedIcon)
  const showNum = Boolean(numValue)

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActivated}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      className={cn(
        "hm-floating-chips-tab-phone__chip",
        "hm-material-style-layer-floating-ultra-thin-effect-2",
        isActivated && "hm-floating-chips-tab-phone__chip--active",
        disabled && "hm-floating-chips-tab-phone__chip--disabled",
      )}
      data-state={resolvedState}
      data-icon={showIcon}
      data-num={showNum}
      onClick={disabled ? undefined : onSelect}
    >
      {!isActivated && (
        <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-fill-1" />
      )}
      {!isActivated && (
        <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-fill-2" />
      )}
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-3" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-4" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-5" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-6" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-7" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-8" />
      {showIcon ? (
        <span className="hm-floating-chips-tab-phone__chip-icon" aria-hidden="true">
          {renderIcon(resolvedIcon)}
        </span>
      ) : null}
      <span className="hm-floating-chips-tab-phone__text-group">
        <span className="hm-floating-chips-tab-phone__chip-label">{label}</span>
        {showNum ? (
          <span className="hm-floating-chips-tab-phone__num">{numValue}</span>
        ) : null}
      </span>
    </button>
  )
}

function getPreviewItems(count = 4): FloatingChipsTabPhoneItem[] {
  return Array.from({ length: count }, (_, index) => ({
    key: `chip-${index + 1}`,
    label: "Title",
  }))
}

function resolveInitialActiveKey(
  items: FloatingChipsTabPhoneItem[],
  defaultActiveKey: string | undefined
) {
  if (defaultActiveKey && items.some((item) => item.key === defaultActiveKey)) {
    return defaultActiveKey
  }

  return items[0]?.key
}

function FloatingChipsTabPhone({
  items,
  activeKey,
  defaultActiveKey,
  onActiveKeyChange,
  通透度: material = "标准",
  类型: type = "tab",
  num = false,
  icon: showIconProp = true,
  状态: state,
  className,
  ...props
}: FloatingChipsTabPhoneProps) {
  const resolvedItems = items?.length
    ? items
    : getPreviewItems()
  const [internalActiveKey, setInternalActiveKey] = useState(() =>
    resolveInitialActiveKey(resolvedItems, defaultActiveKey)
  )
  const currentActiveKey =
    activeKey ?? internalActiveKey ?? defaultActiveKey ?? resolvedItems[0]?.key
  const iconItems =
    type === "icontab"
      ? resolvedItems.map((item) => ({
          ...item,
          icon: item.icon ?? "star_fill",
        }))
      : resolvedItems
  const iconLeadingItems = type === "icontab" ? iconItems.slice(0, 4) : []
  const showFade = type === "tab" || type === "icontab" || type === "tab with icon"
  const isFadeAt300 = type === "tab with icon"

  const handleSelect = (item: FloatingChipsTabPhoneItem) => {
    if (item.disabled) {
      return
    }

    setInternalActiveKey(item.key)
    onActiveKeyChange?.(item.key, item)
  }

  return (
    <div
      className={cn("hm-floating-chips-tab-phone", className)}
      data-material={material}
      data-type={type}
      {...props}
    >
      <div
        className={cn(
          "hm-floating-chips-tab-phone__viewport",
          showFade && "hm-floating-chips-tab-phone__viewport--fade",
          isFadeAt300 && "hm-floating-chips-tab-phone__viewport--fade-300",
        )}
        role="tablist"
        aria-label="Floating chips tabs"
      >
        {type === "icontab" ? (
          <div className="hm-floating-chips-tab-phone__icon-layout">
            {iconLeadingItems.map((item) => {
              const isActive = item.key === currentActiveKey
              const resolvedState = state ?? (isActive ? "activated" : "enable")

              return (
                <FloatingChip
                  key={item.key}
                  active={isActive}
                  state={resolvedState}
                  icon={showIconProp ? item.icon : undefined}
                  activeIcon={showIconProp ? item.activeIcon : undefined}
                  label={item.label}
                  numValue={num ? (item.numValue ?? "99+") : undefined}
                  disabled={item.disabled}
                  onSelect={() => handleSelect(item)}
                />
              )
            })}
          </div>
        ) : (
          <div className="hm-floating-chips-tab-phone__rail">
            {resolvedItems.map((item) => {
              const isActive = item.key === currentActiveKey
              const resolvedState = state ?? (isActive ? "activated" : "enable")

              return (
                <FloatingChip
                  key={item.key}
                  active={isActive}
                  state={resolvedState}
                  icon={showIconProp ? item.icon : undefined}
                  activeIcon={showIconProp ? item.activeIcon : undefined}
                  label={item.label}
                  numValue={num ? (item.numValue ?? "99+") : undefined}
                  disabled={item.disabled}
                  onSelect={() => handleSelect(item)}
                />
              )
            })}
          </div>
        )}
      </div>

      {type === "tab with icon" ? (
        <button
          type="button"
          className={cn(
            "hm-floating-chips-tab-phone__more",
            "hm-material-style-layer-floating-ultra-thin-effect-2",
          )}
          aria-label="更多"
        >
          <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-fill-1" />
          <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-fill-2" />
          <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-1" />
          <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-3" />
          <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-4" />
          <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-5" />
          <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-6" />
          <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-7" />
          <div className="hm-material-style-layer hm-material-style-layer-floating-ultra-thin-effect-8" />
          <span className="hm-floating-chips-tab-phone__more-icon">
            <MoreIcon />
          </span>
        </button>
      ) : null}
      {type === "tab" ? (
        <div className="hm-floating-chips-tab-phone__fade" aria-hidden="true" />
      ) : null}
    </div>
  )
}

export {
  FloatingChipsTabPhone,
  floatingChipsTabPhoneMaterials,
  floatingChipsTabPhoneStates,
  floatingChipsTabPhoneTypes,
}
export type {
  FloatingChipsTabPhoneMaterial,
  FloatingChipsTabPhoneState,
  FloatingChipsTabPhoneType,
}
