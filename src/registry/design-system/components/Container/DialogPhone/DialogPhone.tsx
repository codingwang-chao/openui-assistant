import type { HTMLAttributes, ReactNode } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./dialog-phone.css"

/**
 * DialogPhone 手机对话框
 *
 * Pixso 来源: https://pixso.cn/app/design/QeDttX-H4qVEUZXJjNfTCw?item-id=59:34748
 *
 * 8 种变体 (类型):
 *   content | content+button | title+content_single line |
 *   title+content_2lines | title+content+2 button |
 *   title+content+3 button | progress bar | progress bar+button
 */

const dialogPhoneTypes = [
  "content",
  "content+button",
  "title+content_single line",
  "title+content_2lines",
  "title+content+2 button",
  "title+content+3 button",
  "progress bar",
  "progress bar+button",
] as const

type DialogPhoneType = (typeof dialogPhoneTypes)[number]

interface DialogPhoneButton {
  id: string
  label: string
  onClick?: () => void
  variant?: "normal" | "emphasize"
}

interface DialogPhoneProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "content"> {
  /** Pixso 变体选择器 — 与 DSL 实例名一致 */
  类型?: DialogPhoneType
  /** 受控弹层开关 */
  open?: boolean
  /** 弹层开关回调 */
  onOpenChange?: (open: boolean) => void
  /** 标题 (title+content 系列 & progress bar) */
  title?: ReactNode
  /** 正文内容 */
  content?: ReactNode
  /** 进度条百分比 0–100 */
  progress?: number
  /** 按钮配置 (按类型自动推导默认值) */
  buttons?: DialogPhoneButton[]
  /** 关闭回调 (进度条关闭按钮 + 遮罩点击) */
  onClose?: () => void
  /**
   * 容器内嵌模式。设为 true 时 overlay 使用 position: absolute + inset: 0
   * 约束在父级手机原型容器内，而非默认的 position: fixed 覆盖全屏。
   * 适用于 position: relative + overflow: hidden 的手机原型容器场景。
   */
  内嵌?: boolean
}

/* ── 内部辅助函数 ── */

const typeHasTitle = (type: DialogPhoneType) =>
  type.startsWith("title+content")

const typeHasContent = (type: DialogPhoneType) =>
  type !== "progress bar" && type !== "progress bar+button"

const typeHasButtons = (type: DialogPhoneType) => type.includes("button")

const typeHasProgress = (type: DialogPhoneType) => type.includes("progress bar")

/**
 * 按变体类型推导默认按钮配置
 *
 * DSL 映射:
 *   content+button / progress bar+button → normal,个数=1
 *   title+content+2 button              → emphasize,个数=2
 *   title+content+3 button              → emphasize-port,个数=3
 */
function getDefaultButtons(type: DialogPhoneType): DialogPhoneButton[] {
  switch (type) {
    case "content+button":
    case "progress bar+button":
      return [{ id: "primary", label: "BUTTON", variant: "normal" }]
    case "title+content+2 button":
      return [
        { id: "cancel", label: "BUTTON", variant: "normal" },
        { id: "confirm", label: "BUTTON", variant: "emphasize" },
      ]
    case "title+content+3 button":
      return [
        { id: "action-1", label: "BUTTON", variant: "normal" },
        { id: "action-2", label: "BUTTON", variant: "normal" },
        { id: "action-3", label: "BUTTON", variant: "emphasize" },
      ]
    default:
      return []
  }
}

/**
 * 按钮组布局类型
 *
 * DSL 映射:
 *   title+content+3 button → VERTICAL sp=4 (emphasize-port,个数=3)
 *   title+content+2 button → HORIZONTAL sp=16 (emphasize,个数=2)
 *   其他                   → HORIZONTAL (normal)
 */
function getButtonGroupLayout(type: DialogPhoneType) {
  switch (type) {
    case "title+content+3 button":
      return "vertical"
    case "title+content+2 button":
      return "horizontal-emphasize"
    default:
      return "horizontal"
  }
}

/** .close 组件 — xmark_circle_fill (24×24), HM Symbol fs=24 */
function CloseIcon() {
  return <HMSymbolIcon name="xmark_circle_fill" size={24} />
}

function sanitizeTypeClass(type: DialogPhoneType) {
  return type.replace(/\+/g, "-plus-").replace(/ /g, "-")
}

/* ── DialogPhonePanel ──
 * 纯面板组件，无遮罩/弹层。用于 Storybook 矩阵渲染和内嵌场景。
 */
function DialogPhonePanel({
  类型: type = "content",
  title = "Title",
  content = "AAAAAAAAAAAAAAAAAAAAAAAA",
  progress = 50,
  buttons,
  onClose,
  className,
  ...props
}: Omit<DialogPhoneProps, "open" | "onOpenChange">) {
  const effectiveButtons = buttons ?? getDefaultButtons(type)
  const buttonLayout = getButtonGroupLayout(type)
  const clampedProgress = Math.min(100, Math.max(0, progress))

  return (
    <div
      role="dialog"
      aria-modal={typeHasButtons(type) ? "true" : undefined}
      className={cn("dialog-phone", `dialog-phone--${sanitizeTypeClass(type)}`, className)}
      data-type={type}
      {...props}
    >
      <div className="dialog-phone__surface">
        {/* 标题+内容区域 (title+content 系列) */}
        {typeHasTitle(type) ? (
          <div
            className={cn(
              "dialog-phone__body",
              type === "title+content_2lines" && "dialog-phone__body--two-lines"
            )}
          >
            {/* .Items / 2 Line=OFF|ON — 标题行 */}
            <div
              className={cn(
                "dialog-phone__title-row",
                type === "title+content_2lines" && "dialog-phone__title-row--two-lines"
              )}
            >
              <h2 className="dialog-phone__title">{title}</h2>
            </div>
            {/* Text / 属性 1=1 Line|2 Line — 正文 */}
            <div
              className={cn(
                "dialog-phone__content",
                type === "title+content_single line" && "dialog-phone__content--single-line",
                type === "title+content_2lines" && "dialog-phone__content--two-lines"
              )}
            >
              <p className="dialog-phone__content-text">{content}</p>
            </div>
          </div>
        ) : (
          /* 纯内容 (content, content+button) */
          typeHasContent(type) && (
            <div
              className={cn(
                "dialog-phone__content",
                type === "content+button" && "dialog-phone__content--single-line"
              )}
            >
              <p className="dialog-phone__content-text">{content}</p>
            </div>
          )
        )}

        {/* 进度条 (.progress bar) */}
        {typeHasProgress(type) && (
          <div className="dialog-phone__progress">
            {/* 画板 10: 标题 + 百分比 */}
            <div className="dialog-phone__progress-meta">
              <span className="dialog-phone__progress-title">{title}</span>
              <span className="dialog-phone__progress-value">{Math.round(clampedProgress)}%</span>
            </div>
            {/* 画板 11: 进度条 + 关闭按钮 */}
            <div className="dialog-phone__progress-track-row">
              <div className="dialog-phone__progress-track" aria-hidden="true">
                <div
                  className="dialog-phone__progress-fill"
                  style={{ width: `${clampedProgress}%` }}
                />
              </div>
              <button
                type="button"
                className="dialog-phone__close"
                aria-label="Close"
                title="Close"
                onClick={onClose}
              >
                <CloseIcon />
              </button>
            </div>
          </div>
        )}

        {/* 按钮组 (.Button Group) */}
        {typeHasButtons(type) && effectiveButtons.length > 0 && (
          <div
            className={cn(
              "dialog-phone__button-group",
              `dialog-phone__button-group--${buttonLayout}`
            )}
          >
            {effectiveButtons.map((button) => (
              <div key={button.id} className="dialog-phone__button-item">
                <button
                  type="button"
                  className={cn(
                    "dialog-phone__button",
                    button.variant === "emphasize" && "dialog-phone__button--emphasize"
                  )}
                  aria-label={button.label}
                  onClick={button.onClick}
                >
                  {button.label}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ── DialogPhone ──
 * 可选遮罩弹层的对话框。支持受控 open 模式。
 * 当 open=undefined 时直接渲染面板（无遮罩）。
 *
 * 内嵌模式 (内嵌=true)：
 *   overlay 使用 position: absolute + inset: 0，
 *   约束在父级手机原型容器内。适用于 position: relative 的页面容器。
 *
 * 默认模式 (内嵌=false/undefined)：
 *   overlay 使用 position: fixed + inset: 0，覆盖整个视口。
 *   适用于全屏 Web 应用场景。
 */
function DialogPhone({
  open,
  onOpenChange,
  onClose,
  内嵌,
  ...panelProps
}: DialogPhoneProps) {
  const handleClose = () => {
    onClose?.()
    onOpenChange?.(false)
  }

  const panel = <DialogPhonePanel {...panelProps} onClose={handleClose} />

  if (open === undefined) {
    return panel
  }

  if (!open) {
    return null
  }

  return (
    <div
      className="dialog-phone-overlay"
      data-container={内嵌 ? "true" : undefined}
    >
      <div
        className="dialog-phone-overlay__backdrop"
        onClick={handleClose}
        aria-hidden="true"
      />
      {panel}
    </div>
  )
}

export { DialogPhone, DialogPhonePanel, dialogPhoneTypes }
export type { DialogPhoneProps, DialogPhoneType, DialogPhoneButton }
