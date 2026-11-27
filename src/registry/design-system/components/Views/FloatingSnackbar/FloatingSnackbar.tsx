import * as React from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { SnackbarCloseIcon } from "@/registry/design-system/components/Views/Snackbar"
import { cn } from "@/registry/design-system/lib/utils"

import {
  floatingSnackbarLeftIconTypes,
  floatingSnackbarLeftRegions,
  floatingSnackbarRightRegions,
  floatingSnackbarTextButtonStates,
  floatingSnackbarTransparencies,
} from "./floating-snackbar.constants"
import "./floating-snackbar.css"

export type FloatingSnackbarLeftRegion =
  (typeof floatingSnackbarLeftRegions)[number]
export type FloatingSnackbarRightRegion =
  (typeof floatingSnackbarRightRegions)[number]
export type FloatingSnackbarLeftIconType =
  (typeof floatingSnackbarLeftIconTypes)[number]
export type FloatingSnackbarTextButtonState =
  (typeof floatingSnackbarTextButtonStates)[number]
export type FloatingSnackbarTransparency =
  (typeof floatingSnackbarTransparencies)[number]

export interface FloatingSnackbarProps
  extends React.HTMLAttributes<HTMLDivElement> {
  左侧区域?: FloatingSnackbarLeftRegion
  左侧图标类型?: FloatingSnackbarLeftIconType
  右侧区域?: FloatingSnackbarRightRegion
  文字按钮状态?: FloatingSnackbarTextButtonState
  通透度?: FloatingSnackbarTransparency
  标题?: string
  副标题?: string
  按钮文案?: string
  图片?: React.ReactNode
  图标?: React.ReactNode
  onAction?: () => void
  onClose?: () => void
  关闭按钮无障碍标签?: string
}

/* ── Arrow Right icon (12×24) — Pixso .Arrow-right small ── */

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <HMSymbolIcon
      className={cn("hm-floating-snackbar__arrow", className)}
      name="chevron_right"
      size={24}
      style={{ fontSize: 18, width: 12 }}
    />
  )
}

/* ── Default snackbar icon (HM Symbol U+F012F) ── */

function FloatingSnackbarIcon({ className }: { className?: string }) {
  return (
    <HMSymbolIcon
      className={className}
      name="segmented_button_highlight"
      size={24}
    />
  )
}

/* ── Right area variants ── */

function RightArea({
  右侧区域 = "text+cancel",
  文字按钮状态 = "Nomal",
  按钮文案 = "TEXT BT",
  onAction,
  onClose,
  关闭按钮无障碍标签 = "关闭",
}: {
  右侧区域?: FloatingSnackbarRightRegion
  文字按钮状态?: FloatingSnackbarTextButtonState
  按钮文案?: string
  onAction?: () => void
  onClose?: () => void
  关闭按钮无障碍标签?: string
}) {
  switch (右侧区域) {
    case "button+arrow":
      // Pixso: .button+arrow INSTANCE = text + chevron only, NO close icon
      return (
        <div className="hm-floating-snackbar__right hm-floating-snackbar__right--button-arrow">
          <button
            type="button"
            className="hm-floating-snackbar__action-btn"
            onClick={onAction}
          >
            <span className="hm-floating-snackbar__action-text">{按钮文案}</span>
            <ArrowRightIcon />
          </button>
        </div>
      )

    case "smallbutton+cancel":
      // Pixso 5344:714: Button-Phone SmallEmphasized (72×28, #0A59F7 fill, white text) + .cancel
      return (
        <div className="hm-floating-snackbar__right hm-floating-snackbar__right--smallbutton-cancel">
          <button
            type="button"
            className="hm-floating-snackbar__emphasized-btn"
            onClick={onAction}
          >
            {按钮文案 === "TEXT BT" ? "BTN" : 按钮文案}
          </button>
          <button
            type="button"
            aria-label={关闭按钮无障碍标签}
            className="hm-floating-snackbar__close"
            onClick={onClose}
          >
            <SnackbarCloseIcon />
          </button>
        </div>
      )

    case "cancel":
      return (
        <div className="hm-floating-snackbar__right hm-floating-snackbar__right--cancel">
          <button
            type="button"
            aria-label={关闭按钮无障碍标签}
            className="hm-floating-snackbar__close"
            onClick={onClose}
          >
            <SnackbarCloseIcon />
          </button>
        </div>
      )

    case "text button":
      // Pixso 5344:407 - 4 states: Nomal / Hover / Pressed / Disable
      return (
        <div className="hm-floating-snackbar__right hm-floating-snackbar__right--text-button">
          <button
            type="button"
            className={cn(
              "hm-floating-snackbar__text-btn",
              `hm-floating-snackbar__text-btn--${文字按钮状态}`,
            )}
            disabled={文字按钮状态 === "Disable"}
            onClick={onAction}
          >
            {按钮文案}
          </button>
        </div>
      )

    case "text+cancel":
    default:
      return (
        <div className="hm-floating-snackbar__right hm-floating-snackbar__right--text-cancel">
          <button
            type="button"
            className={cn(
              "hm-floating-snackbar__text-btn",
              `hm-floating-snackbar__text-btn--${文字按钮状态}`,
            )}
            disabled={文字按钮状态 === "Disable"}
            onClick={onAction}
          >
            {按钮文案}
          </button>
          <button
            type="button"
            aria-label={关闭按钮无障碍标签}
            className="hm-floating-snackbar__close"
            onClick={onClose}
          >
            <SnackbarCloseIcon />
          </button>
        </div>
      )
  }
}

/* ── Main component ── */

export function FloatingSnackbar({
  左侧区域 = "1",
  左侧图标类型 = "24icon",
  右侧区域 = "text+cancel",
  文字按钮状态 = "Nomal",
  通透度 = "标准",
  标题 = "Title",
  副标题 = "Subtitle",
  按钮文案 = "TEXT BT",
  图片,
  图标,
  onAction,
  onClose,
  关闭按钮无障碍标签 = "关闭",
  className,
  ...props
}: FloatingSnackbarProps) {
  return (
    <div
      aria-live="polite"
      className={cn(
        "hm-floating-snackbar",
        "hm-material-style-layer-floating-thick-effect-1",
        className,
      )}
      data-left-region={左侧区域}
      data-left-icon-type={左侧图标类型}
      data-right-region={右侧区域}
      data-transparency={通透度}
      role="status"
      {...props}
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
      <div className="hm-floating-snackbar__left">
        {左侧图标类型 === "image" ? (
          <span className="hm-floating-snackbar__image">
            {图片 ?? (
              <span className="hm-floating-snackbar__image-placeholder" aria-hidden="true" />
            )}
          </span>
        ) : (
          <span className="hm-floating-snackbar__icon">
            {图标 ?? <FloatingSnackbarIcon />}
          </span>
        )}
        {左侧区域 === "1" ? (
          <span className="hm-floating-snackbar__title hm-floating-snackbar__title--single">
            {标题}
          </span>
        ) : (
          <div className="hm-floating-snackbar__copy">
            <span className="hm-floating-snackbar__title">{标题}</span>
            <span className="hm-floating-snackbar__subtitle">{副标题}</span>
          </div>
        )}
      </div>

      <RightArea
        右侧区域={右侧区域}
        文字按钮状态={文字按钮状态}
        按钮文案={按钮文案}
        onAction={onAction}
        onClose={onClose}
        关闭按钮无障碍标签={关闭按钮无障碍标签}
      />
    </div>
  )
}

export default FloatingSnackbar
