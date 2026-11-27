import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  MouseEventHandler,
  ReactNode,
} from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { StatusBar } from "@/registry/design-system/components/Publis/StatusBar"
import type { CellType } from "@/registry/design-system/components/Publis/StatusBar"
import { cn } from "@/registry/design-system/lib/utils"

import {
  floatingTitleBarIconButtonSizes,
  floatingTitleBarIconOptions,
  floatingTitleBarMaskOptions,
  floatingTitleBarSizes,
  floatingTitleBarTransparencies,
  floatingTitleBarTypes,
} from "./floating-title-bar.constants"
import "./floating-title-bar.css"

export type FloatingTitleBarType = (typeof floatingTitleBarTypes)[number]
export type FloatingTitleBarTransparency =
  (typeof floatingTitleBarTransparencies)[number]
export type FloatingTitleBarIcon = (typeof floatingTitleBarIconOptions)[number]
export type FloatingTitleBarSize = (typeof floatingTitleBarSizes)[number]
export type FloatingTitleBarIconButtonSize =
  (typeof floatingTitleBarIconButtonSizes)[number]
export type FloatingTitleBarMaskOption =
  (typeof floatingTitleBarMaskOptions)[number]
export type FloatingTitleBarLeadingKind = "back" | "drawer"

type FloatingTitleBarButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children" | "disabled" | "onClick" | "type"
>

export interface FloatingTitleBarAction {
  id?: string
  icon?: ReactNode
  label: string
  onClick?: MouseEventHandler<HTMLButtonElement>
  disabled?: boolean
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"]
  buttonProps?: FloatingTitleBarButtonProps
}

export interface FloatingTitleBarLeadingAction {
  kind?: FloatingTitleBarLeadingKind
  icon?: ReactNode
  label: string
  onClick?: MouseEventHandler<HTMLButtonElement>
  disabled?: boolean
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"]
  buttonProps?: FloatingTitleBarButtonProps
}

export interface FloatingTitleBarProps
  extends Omit<ComponentPropsWithoutRef<"header">, "children"> {
  标题类型?: FloatingTitleBarType
  通透度?: FloatingTitleBarTransparency
  Icon?: FloatingTitleBarIcon
  Size?: FloatingTitleBarSize
  title?: string
  subtitleText?: string
  subtitle?: boolean
  leadingAction?: FloatingTitleBarLeadingAction | null
  actions?: FloatingTitleBarAction[]
  /** StatusBar Color Mode */
  "Color Mode"?: "Light" | "Dark"
  /** cell 信号类型 */
  类型?: CellType
  /** dual card 5G 开关 */
  dualCard5G?: boolean
  /** wifi Flux 开关 */
  Flux?: boolean
  /** single card 5G 开关 */
  singleCard5G?: boolean
  /** Icon Button 尺寸 */
  iconButton尺寸?: FloatingTitleBarIconButtonSize
  /** FloatingTitleBar-mask 属性1 */
  属性1?: FloatingTitleBarMaskOption
}

const defaultIconCount: Record<FloatingTitleBarType, FloatingTitleBarIcon> = {
  "Big": 3,
  "Normal": 3,
  "Secondary": 1,
  "Drawer": 1,
}

// Light/Blur/FLOATING_ULTRA_THIN — Icon Button 的填充层与效果层。
// `effect-2` 带 backdrop-filter，受层叠上下文限制只能挂在按钮自身。
const iconButtonMaterialLayerClassNames = [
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

function FloatingTitleBarIconButton({
  buttonProps,
  disabled,
  icon,
  label,
  onClick,
  type = "button",
}: FloatingTitleBarAction) {
  return (
    <button
      aria-label={label}
      className={cn(
        "hm-floating-title-bar__icon-button",
        "hm-material-style-layer-floating-ultra-thin-effect-2",
      )}
      disabled={disabled}
      onClick={onClick}
      title={label}
      type={type}
      {...buttonProps}
    >
      {iconButtonMaterialLayerClassNames.map((layerClassName) => (
        <span
          aria-hidden="true"
          className={cn("hm-material-style-layer", layerClassName)}
          key={layerClassName}
        />
      ))}
      <span aria-hidden="true" className="hm-floating-title-bar__icon-glyph">
        {icon ?? <HMSymbolIcon name="circle_dashed" size={20} />}
      </span>
    </button>
  )
}

function FloatingTitleBarLeadingButton({
  kind = "back",
  icon,
  label,
  ...rest
}: FloatingTitleBarLeadingAction) {
  const fallbackIcon =
    kind === "drawer" ? <HMSymbolIcon name="list_bullet" size={20} /> : <HMSymbolIcon name="chevron_left" size={20} />

  return (
    <FloatingTitleBarIconButton
      {...rest}
      icon={icon ?? fallbackIcon}
      label={label}
    />
  )
}

function createPreviewActions(count: FloatingTitleBarIcon) {
  return Array.from({ length: count }, (_, index) => ({
    id: `preview-${index + 1}`,
    label: `Action ${index + 1}`,
  }))
}

function resolveLeadingAction({
  leadingAction,
  type,
}: {
  leadingAction?: FloatingTitleBarLeadingAction | null
  type: FloatingTitleBarType
}) {
  if (leadingAction === null) {
    return undefined
  }

  if (leadingAction) {
    return leadingAction
  }

  if (type === "Secondary") {
    return { kind: "back" as const, label: "Back" }
  }

  if (type === "Drawer") {
    return { kind: "drawer" as const, label: "Drawer" }
  }

  return undefined
}

function resolveActions({
  actions,
  iconCount,
}: {
  actions?: FloatingTitleBarAction[]
  iconCount: FloatingTitleBarIcon
}) {
  if (actions) {
    return actions.slice(0, iconCount)
  }

  return createPreviewActions(iconCount)
}

export function FloatingTitleBar({
  标题类型: type = "Big",
  通透度: transparency = "标准",
  Icon,
  Size,
  title,
  subtitleText,
  subtitle,
  leadingAction,
  actions,
  "Color Mode": colorMode = "Light",
  类型 = "1",
  dualCard5G = false,
  Flux = false,
  singleCard5G = false,
  iconButton尺寸 = 40,
  属性1 = "light",
  className,
  ...props
}: FloatingTitleBarProps) {
  const iconCount = Icon ?? defaultIconCount[type]
  const resolvedActions = resolveActions({ actions, iconCount })
  const resolvedLeadingAction = resolveLeadingAction({ leadingAction, type })

  const showSubtitleBySize =
    Size === "big title+subtitle"
      ? true
      : Size === "Big title"
        ? false
        : undefined
  // Real copy is a precondition for every text node: `subtitle` / `Size` /
  // `标题类型` only decide whether a subtitle is allowed, never whether a
  // placeholder gets invented. The title renders only when one is supplied.
  const hasTitleText = typeof title === "string" && title.trim().length > 0
  const hasSubtitleText =
    typeof subtitleText === "string" && subtitleText.trim().length > 0
  const showSubtitle =
    hasSubtitleText &&
    (subtitle ?? showSubtitleBySize ?? (type === "Big" || type === "Secondary"))

  return (
    <header
      className={cn("hm-floating-title-bar", className)}
      data-icon={iconCount}
      data-icon-button-size={iconButton尺寸}
      data-mask={属性1}
      data-title-type={type}
      data-transparency={transparency}
      {...props}
    >
      <div className="hm-floating-title-bar__surface" />
      <StatusBar
        {...{
          "Color Mode": colorMode,
          类型,
          dualCard5G,
          Flux,
          singleCard5G,
        }}
        className="hm-floating-title-bar__status"
      />
      <div className="hm-floating-title-bar__content">
        {type === "Big" ? (
          <>
            <div className="hm-floating-title-bar__actions hm-floating-title-bar__actions--top">
              {resolvedActions.map((action) => (
                <FloatingTitleBarIconButton key={action.id ?? action.label} {...action} />
              ))}
            </div>
            <div className="hm-floating-title-bar__large-title">
              {hasTitleText ? (
                <h1 className="hm-floating-title-bar__title hm-floating-title-bar__title--large">
                  {title}
                </h1>
              ) : null}
              {showSubtitle ? (
                <p className="hm-floating-title-bar__subtitle">{subtitleText}</p>
              ) : null}
            </div>
          </>
        ) : (
          <div className="hm-floating-title-bar__row">
            <div className="hm-floating-title-bar__left">
              {resolvedLeadingAction ? (
                <FloatingTitleBarLeadingButton {...resolvedLeadingAction} />
              ) : null}
              <div className="hm-floating-title-bar__text">
                {hasTitleText ? (
                  <h1 className="hm-floating-title-bar__title">{title}</h1>
                ) : null}
                {showSubtitle ? (
                  <p className="hm-floating-title-bar__subtitle">{subtitleText}</p>
                ) : null}
              </div>
            </div>
            <div className="hm-floating-title-bar__actions">
              {resolvedActions.map((action) => (
                <FloatingTitleBarIconButton key={action.id ?? action.label} {...action} />
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
