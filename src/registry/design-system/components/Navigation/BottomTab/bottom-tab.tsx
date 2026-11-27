import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  MouseEvent,
  ReactNode,
} from "react"
import { useState } from "react"
import { cva } from "class-variance-authority"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import {
  bottomTabCounts,
  bottomTabIndicatorModes,
  bottomTabLandOptions,
  bottomTabLayouts,
} from "./bottom-tab.constants"

export type BottomTabCount = (typeof bottomTabCounts)[number]
export type BottomTabLand = (typeof bottomTabLandOptions)[number]
export type BottomTabIndicatorMode = (typeof bottomTabIndicatorModes)[number]
export type BottomTabLayout = (typeof bottomTabLayouts)[number]

type BottomTabButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children" | "disabled" | "onClick" | "type"
>

export interface BottomTabItem {
  key: string
  label: string
  icon: ReactNode
  activeIcon?: ReactNode
  disabled?: boolean
  onSelect?: (event: MouseEvent<HTMLButtonElement>) => void
  buttonProps?: BottomTabButtonProps
}

export type BottomTabProps = ComponentPropsWithoutRef<"nav"> & {
  items?: BottomTabItem[]
  activeKey?: string
  defaultActiveKey?: string
  onActiveKeyChange?: (key: string, item: BottomTabItem) => void
  layout?: BottomTabLayout
  indicatorMode?: BottomTabIndicatorMode
  个数?: BottomTabCount
  land?: BottomTabLand
}

const tabShellVariants = cva("relative inline-flex w-[360px] max-w-full flex-col text-[color:var(--harmony-font-primary)]")

const surfaceVariants = cva(
  "relative flex w-full flex-col overflow-hidden bg-[color:var(--harmony-comp-background-material-tabs,var(--harmony-comp-background-gray))]",
  {
    variants: {
      layout: {
        port: "h-[76px]",
        land: "h-[68px]",
      },
    },
    defaultVariants: {
      layout: "port",
    },
  },
)

const contentRailVariants = cva("grid w-full place-items-stretch", {
  variants: {
    layout: {
      port: "h-12",
      land: "h-10",
    },
  },
  defaultVariants: {
    layout: "port",
  },
})

const cellVariants = cva("flex w-full items-center justify-center", {
  variants: {
    layout: {
      port: "h-12",
      land: "h-10",
    },
  },
  defaultVariants: {
    layout: "port",
  },
})

const itemFrameVariants = cva(
  "group relative inline-flex h-full w-full items-center justify-center rounded-[10px] bg-transparent outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[color:var(--harmony-interactive-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[color:var(--harmony-comp-background-primary)] disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      layout: {
        port: "flex-col gap-[2px] px-1 py-1",
        land: "flex-row gap-2 px-2 py-2",
      },
    },
    defaultVariants: {
      layout: "port",
    },
  },
)

const handleToneClasses = {
  Light: "bg-[rgba(0,0,0,0.2)]",
  Dark: "bg-[rgba(255,255,255,0.5)]",
  Transparent: "bg-[rgba(255,255,255,0.7)]",
} satisfies Record<BottomTabIndicatorMode, string>

const labelVariants = cva(
  "truncate text-[10px] font-medium leading-[14px] tracking-[0px] [font-family:\"HarmonyHeiTi\",\"Geist_Variable\",sans-serif]",
  {
    variants: {
      layout: {
        port: "w-full text-center",
        land: "min-w-0 flex-1 text-left",
      },
    },
    defaultVariants: {
      layout: "port",
    },
  },
)

function getPreviewItems(count: number): BottomTabItem[] {
  return Array.from({ length: count }, (_, index) => ({
    key: `preview-${index + 1}`,
    label: "Tab",
    icon: <HMSymbolIcon name="person_crop_circle_fill_1" size={24} />,
  }))
}

function clampPreviewCount(count: number) {
  return Math.min(5, Math.max(2, count))
}

function resolveLayout(layout?: BottomTabLayout, land?: BottomTabLand): BottomTabLayout {
  if (layout) {
    return layout
  }

  return land === "ON" ? "land" : "port"
}

function resolveCount(items: BottomTabItem[] | undefined, 个数?: BottomTabCount) {
  if (items?.length) {
    return items.length
  }

  return Number(个数 ?? "4")
}

function resolveItems(items: BottomTabItem[] | undefined, count: number) {
  if (items?.length) {
    return items
  }

  return getPreviewItems(clampPreviewCount(count))
}

function resolveInitialActiveKey(items: BottomTabItem[], defaultActiveKey: string | undefined, isPreviewMode: boolean) {
  if (defaultActiveKey && items.some((item) => item.key === defaultActiveKey)) {
    return defaultActiveKey
  }

  if (isPreviewMode) {
    return items.at(-1)?.key ?? items[0]?.key
  }

  return items[0]?.key
}

function getRenderableActiveKey(items: BottomTabItem[], candidate?: string) {
  if (candidate && items.some((item) => item.key === candidate)) {
    return candidate
  }

  return items[0]?.key
}

function BottomTabButton({
  active,
  item,
  layout,
  onSelect,
}: {
  active: boolean
  item: BottomTabItem
  layout: BottomTabLayout
  onSelect: (item: BottomTabItem, event: MouseEvent<HTMLButtonElement>) => void
}) {
  const { buttonProps, disabled, icon, activeIcon, label } = item

  return (
    <button
      aria-current={active ? "page" : undefined}
      aria-label={label}
      className={itemFrameVariants({ layout })}
      data-active={active ? "true" : "false"}
      disabled={disabled}
      onClick={(event) => onSelect(item, event)}
      type="button"
      {...buttonProps}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-6 shrink-0 items-center justify-center [&_svg]:size-6 [&_svg]:shrink-0",
          active ? "text-[color:var(--harmony-icon-emphasize)]" : "text-[color:var(--harmony-icon-secondary)]",
        )}
      >
        {active ? activeIcon ?? icon : icon}
      </span>
      <span
        className={cn(
          labelVariants({ layout }),
          active ? "text-[color:var(--harmony-font-emphasize)]" : "text-[color:var(--harmony-font-secondary)]",
        )}
      >
        {label}
      </span>
    </button>
  )
}

export function BottomTab({
  activeKey,
  className,
  defaultActiveKey,
  indicatorMode = "Light",
  items,
  land,
  layout,
  onActiveKeyChange,
  个数,
  ...props
}: BottomTabProps) {
  const resolvedLayout = resolveLayout(layout, land)
  const resolvedCount = resolveCount(items, 个数)
  const resolvedItems = resolveItems(items, resolvedCount)
  const isPreviewMode = !items?.length
  const [uncontrolledActiveKey, setUncontrolledActiveKey] = useState(() =>
    resolveInitialActiveKey(resolvedItems, defaultActiveKey, isPreviewMode),
  )

  const currentActiveKey = activeKey ?? uncontrolledActiveKey
  const renderableActiveKey = getRenderableActiveKey(resolvedItems, currentActiveKey)

  const handleSelect = (item: BottomTabItem, event: MouseEvent<HTMLButtonElement>) => {
    if (activeKey === undefined) {
      setUncontrolledActiveKey(item.key)
    }

    item.onSelect?.(event)
    onActiveKeyChange?.(item.key, item)
  }

  return (
    <nav
      aria-label="Bottom tab navigation"
      className={cn(
        tabShellVariants(),
        c2dClass("BottomTab", {
          个数: String(个数 ?? resolvedItems.length),
          land: land ?? "OFF",
          activeKey: renderableActiveKey ?? "",
        }),
        className,
      )}
      data-count={String(resolvedItems.length)}
      data-indicator-mode={indicatorMode}
      data-land={land}
      data-layout={resolvedLayout}
      {...props}
    >
      <div
        className={surfaceVariants({ layout: resolvedLayout })}
        style={{
          backdropFilter:
            "var(--harmony-comp-background-material-tabs-blur, blur(80px))",
        }}
      >
        <div
          className={contentRailVariants({ layout: resolvedLayout })}
          style={{ gridTemplateColumns: `repeat(${resolvedItems.length}, minmax(0, 1fr))` }}
        >
          {resolvedItems.map((item) => (
            <div className={cellVariants({ layout: resolvedLayout })} key={item.key}>
              <BottomTabButton
                active={item.key === renderableActiveKey}
                item={item}
                layout={resolvedLayout}
                onSelect={handleSelect}
              />
            </div>
          ))}
        </div>
        <div className="relative h-7 w-full">
          <span
            aria-hidden="true"
            className={cn(
              "absolute left-1/2 top-[17px] block h-[5px] w-28 -translate-x-1/2 rounded-[4px]",
              handleToneClasses[indicatorMode],
            )}
          />
        </div>
      </div>
    </nav>
  )
}
