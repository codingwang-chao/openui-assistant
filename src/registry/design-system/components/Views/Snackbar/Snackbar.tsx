import * as React from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import {
  snackbarLeftIconTypes,
  snackbarLeftRegions,
  snackbarRightRegions,
  snackbarTextButtonStates,
} from "./snackbar.constants"
import "./snackbar.css"

export type SnackbarLeftRegion = (typeof snackbarLeftRegions)[number]
export type SnackbarRightRegion = (typeof snackbarRightRegions)[number]
export type SnackbarLeftIconType = (typeof snackbarLeftIconTypes)[number]
export type SnackbarTextButtonState = (typeof snackbarTextButtonStates)[number]

export interface SnackbarProps
  extends React.HTMLAttributes<HTMLDivElement> {
  左侧区域?: SnackbarLeftRegion
  左侧图标类型?: SnackbarLeftIconType
  右侧区域?: SnackbarRightRegion
  文字按钮状态?: SnackbarTextButtonState
  标题?: string
  副标题?: string
  按钮文案?: string
  图片?: React.ReactNode
  图标?: React.ReactNode
  onAction?: () => void
  onClose?: () => void
  关闭按钮无障碍标签?: string
  底部偏移?: number
}

/* ── Arrow Right icon (12×24) ── */

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <HMSymbolIcon
      className={cn("snackbar-arrow", className)}
      name="chevron_right"
      size={24}
      style={{ fontSize: 18, width: 12 }}
    />
  )
}

/* ── Default snackbar icon (HM Symbol U+F012F) ── */

function SnackbarIcon({ className }: { className?: string }) {
  return (
    <HMSymbolIcon
      className={className}
      name="segmented_button_highlight"
      size={24}
    />
  )
}

/* ── Close icon (32×32) ── */

export function SnackbarCloseIcon({ className }: { className?: string }) {
  return (
    <HMSymbolIcon
      className={className}
      name="xmark"
      size={32}
      style={{ fontSize: 16 }}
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
  右侧区域?: SnackbarRightRegion
  文字按钮状态?: SnackbarTextButtonState
  按钮文案?: string
  onAction?: () => void
  onClose?: () => void
  关闭按钮无障碍标签?: string
}) {
  switch (右侧区域) {
    case "button+arrow":
      return (
        <div className="snackbar-right snackbar-right--button-arrow">
          <button
            type="button"
            className="snackbar-action-btn"
            onClick={onAction}
          >
            <span className="snackbar-action-text">{按钮文案}</span>
            <ArrowRightIcon />
          </button>
        </div>
      )

    case "smallbutton+cancel":
      return (
        <div className="snackbar-right snackbar-right--smallbutton-cancel">
          <button
            type="button"
            className="snackbar-emphasized-btn"
            onClick={onAction}
          >
            {按钮文案 === "TEXT BT" ? "BTN" : 按钮文案}
          </button>
          <button
            type="button"
            aria-label={关闭按钮无障碍标签}
            className="snackbar-close-btn"
            onClick={onClose}
          >
            <SnackbarCloseIcon />
          </button>
        </div>
      )

    case "cancel":
      return (
        <div className="snackbar-right snackbar-right--cancel">
          <button
            type="button"
            aria-label={关闭按钮无障碍标签}
            className="snackbar-close-btn"
            onClick={onClose}
          >
            <SnackbarCloseIcon />
          </button>
        </div>
      )

    case "text button":
      return (
        <div className="snackbar-right snackbar-right--text-button">
          <button
            type="button"
            className={cn(
              "snackbar-text-btn",
              `snackbar-text-btn--${文字按钮状态}`,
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
        <div className="snackbar-right snackbar-right--text-cancel">
          <button
            type="button"
            className={cn(
              "snackbar-text-btn",
              `snackbar-text-btn--${文字按钮状态}`,
            )}
            disabled={文字按钮状态 === "Disable"}
            onClick={onAction}
          >
            {按钮文案}
          </button>
          <button
            type="button"
            aria-label={关闭按钮无障碍标签}
            className="snackbar-close-btn"
            onClick={onClose}
          >
            <SnackbarCloseIcon />
          </button>
        </div>
      )
  }
}

/* ── Main component ── */

export function Snackbar({
  左侧区域 = "1",
  左侧图标类型 = "24icon",
  右侧区域 = "text+cancel",
  文字按钮状态 = "Nomal",
  标题 = "Title",
  副标题 = "Subtitle",
  按钮文案 = "TEXT BT",
  图片,
  图标,
  onAction,
  onClose,
  关闭按钮无障碍标签 = "关闭",
  底部偏移,
  className,
  ...props
}: SnackbarProps) {
  const content = (
    <div
      aria-live="polite"
      className={cn("snackbar-root", className)}
      data-left-region={左侧区域}
      data-left-icon-type={左侧图标类型}
      data-right-region={右侧区域}
      role="status"
      {...props}
    >
      <div
        className="snackbar-left"
      >
        {左侧图标类型 === "image" ? (
          <span className="snackbar-image">
            {图片 ?? (
              <span className="snackbar-image-placeholder" aria-hidden="true" />
            )}
          </span>
        ) : (
          <span className="snackbar-icon">
            {图标 ?? <SnackbarIcon />}
          </span>
        )}
        {左侧区域 === "1" ? (
          <span className="snackbar-title snackbar-title--single">
            {标题}
          </span>
        ) : (
          <div className="snackbar-copy">
            <span className="snackbar-title">{标题}</span>
            <span className="snackbar-subtitle">{副标题}</span>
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

  if (底部偏移 !== undefined) {
    return (
      <div
        className="absolute left-0 right-0 flex justify-center"
        style={{ bottom: `${底部偏移}px`, zIndex: 60 }}
      >
        {content}
      </div>
    )
  }

  return content
}

export default Snackbar
