import type { ComponentPropsWithoutRef, CSSProperties } from "react"

import { Divider } from "@/registry/design-system/components/Views/Divider"
import { c2dClass } from "@/registry/design-system/lib/code2design"
import { cn } from "@/registry/design-system/lib/utils"

import {
  floatingDialogVariantWidthMap,
  type FloatingDialog类型,
  type FloatingDialog通透度,
  type FloatingDialogMask,
  type FloatingDialogButtonGroup类型,
  type FloatingDialogButtonGroup个数,
} from "./floatingdialog.constants"
import "./floatingdialog.css"

type FloatingDialogResolvedButtonCount = 0 | FloatingDialogButtonGroup个数

export interface FloatingDialogProps
  extends Omit<ComponentPropsWithoutRef<"section">, "children"> {
  /** Pixso `类型` */
  类型?: FloatingDialog类型
  /** Pixso `通透度` */
  通透度?: FloatingDialog通透度
  /** 是否显示遮罩层，默认 off */
  mask?: FloatingDialogMask
  /** 按钮组配置对象，与 `按钮组类型`/`按钮组个数` 互斥，优先使用扁平 props */
  按钮组?: FloatingDialogButtonGroupProps
  /** 按钮组类型（扁平便利 prop，优先于 `按钮组.类型`） */
  按钮组类型?: FloatingDialogButtonGroup类型
  /** 按钮组个数（扁平便利 prop，优先于 `按钮组.个数`） */
  按钮组个数?: FloatingDialogButtonGroup个数
}

type FloatingDialogStyle = CSSProperties & {
  "--hm-floating-dialog-width"?: string
}

const BODY_TWO_LINE = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
const BODY_ONE_LINE = "AAAAAAAAAAAAAAAAAAAAAAAA"

function FloatingDialog({
  类型 = "content",
  通透度 = "标准",
  mask = "off",
  按钮组,
  按钮组类型,
  按钮组个数,
  className,
  style,
  ...props
}: FloatingDialogProps) {
  const width = floatingDialogVariantWidthMap[类型]
  const hasTitle = 类型.startsWith("title+content")
  const hasAuxiliary = 类型 === "title+content_2lines"
  const hasBody =
    类型 === "content" ||
    类型 === "content+button" ||
    类型.startsWith("title+content")
  const hasSingleLineBody = 类型 === "content+button"
  const hasProgress = 类型 === "progress bar" || 类型 === "progress bar+button"

  const defaultCount = getDefaultButtonCount(类型)
  const buttonGroupType = 按钮组类型 ?? 按钮组?.类型 ?? "normal"
  const buttonGroupCount = 按钮组个数 ?? 按钮组?.个数 ?? defaultCount

  return (
    <>
      {mask === "on" ? (
        <div className="hm-floating-dialog__mask" aria-hidden="true" />
      ) : null}
      <section
        className={cn(
          "hm-floating-dialog",
          "hm-material-floating-ultra-thick",
          c2dClass("FloatingDialog", { 类型, 通透度 }),
          className,
        )}
        data-类型={类型}
        data-通透度={通透度}
        style={{
          "--hm-floating-dialog-width": `${width}px`,
          ...style,
        } as FloatingDialogStyle}
        {...props}
      >
        {hasTitle ? (
          <div
            className={cn(
              "hm-floating-dialog__title-block",
              hasAuxiliary && "hm-floating-dialog__title-block--with-auxiliary",
            )}
          >
            <h3 className="hm-floating-dialog__title">Title</h3>
            {hasAuxiliary ? (
              <p className="hm-floating-dialog__auxiliary">Auxiliary Text</p>
            ) : null}
          </div>
        ) : null}

        {hasBody ? (
          <p
            className={cn(
              "hm-floating-dialog__body",
              hasSingleLineBody && "hm-floating-dialog__body--single",
              !hasTitle && "hm-floating-dialog__body--content-only",
            )}
          >
            {hasSingleLineBody ? BODY_ONE_LINE : BODY_TWO_LINE}
          </p>
        ) : null}

        {hasProgress ? <FloatingDialogProgress /> : null}

        {isButtonGroupCount(buttonGroupCount) ? (
          <FloatingDialogButtonGroup 类型={buttonGroupType} 个数={buttonGroupCount} />
        ) : null}
      </section>
    </>
  )
}

/* ──────────────────────────────────────────────
 * FloatingDialogButtonGroup — 按钮组子组件
 * Pixso DSL 对齐：类型（normal/emphasize/emphasize-port）、个数（1/2/3）
 * ────────────────────────────────────────────── */

export interface FloatingDialogButtonGroupProps {
  /** 按钮组类型：normal（全次要）、emphasize（末尾主按钮）、emphasize-port（首位主按钮，竖排） */
  类型?: FloatingDialogButtonGroup类型
  /** 按钮个数：1、2、3 */
  个数?: FloatingDialogButtonGroup个数
}

function FloatingDialogButtonGroup({
  类型 = "normal",
  个数 = 1,
}: FloatingDialogButtonGroupProps) {
  const count = 个数

  const showDivider = 类型 === "normal" && count === 2

  // emphasize-port：所有数量都竖排
  if (类型 === "emphasize-port") {
    return (
      <div className="hm-floating-dialog__button-column">
        {Array.from({ length: count }, (_, i) => (
          <FloatingDialogButton
            key={i}
            tone={getButtonToneForPosition(类型, count, i)}
            wide
          />
        ))}
      </div>
    )
  }

  if (count === 1) {
    return (
      <div className="hm-floating-dialog__button-row hm-floating-dialog__button-row--single">
        <FloatingDialogButton tone={getButtonToneForPosition(类型, 1, 0)} />
      </div>
    )
  }

  if (count === 2) {
    return (
      <div className="hm-floating-dialog__button-row hm-floating-dialog__button-row--two">
        <FloatingDialogButton tone={getButtonToneForPosition(类型, 2, 0)} />
        {showDivider ? (
          <Divider
            方向="vertical"
            尺寸="1"
            颜色="var(--harmony-comp-background-secondary)"
            className="hm-floating-dialog__button-divider"
            aria-hidden="true"
          />
        ) : null}
        <FloatingDialogButton tone={getButtonToneForPosition(类型, 2, 1)} />
      </div>
    )
  }

  // count === 3，非 emphasize-port
  return (
    <div className="hm-floating-dialog__button-column">
      {Array.from({ length: count }, (_, i) => (
        <FloatingDialogButton
          key={i}
          tone={getButtonToneForPosition(类型, count, i)}
          wide
        />
      ))}
    </div>
  )
}

/* ──────────────────────────────────────────────
 * 内部辅助函数
 * ────────────────────────────────────────────── */

function getDefaultButtonCount(类型: FloatingDialog类型): FloatingDialogResolvedButtonCount {
  switch (类型) {
    case "content+button":
    case "progress bar+button":
      return 1
    case "title+content+2 button":
      return 2
    case "title+content+3 button":
      return 3
    default:
      return 0
  }
}

function isButtonGroupCount(value: FloatingDialogResolvedButtonCount): value is FloatingDialogButtonGroup个数 {
  return value === 1 || value === 2 || value === 3
}

function getButtonToneForPosition(
  类型: FloatingDialogButtonGroup类型,
  总数: number,
  位置: number,
): "primary" | "secondary" {
  switch (类型) {
    case "normal":
      return "secondary"
    case "emphasize":
      return 位置 === 总数 - 1 ? "primary" : "secondary"
    case "emphasize-port":
      return 位置 === 0 ? "primary" : "secondary"
    default:
      return "secondary"
  }
}

function FloatingDialogButton({
  tone,
  wide = false,
}: {
  tone: "primary" | "secondary"
  wide?: boolean
}) {
  return (
    <button
      type="button"
      className={cn(
        "hm-floating-dialog__button",
        `hm-floating-dialog__button--${tone}`,
        wide && "hm-floating-dialog__button--wide",
      )}
    >
      BUTTON
    </button>
  )
}

function FloatingDialogProgress() {
  return (
    <div className="hm-floating-dialog__progress">
      <div className="hm-floating-dialog__progress-header">
        <span className="hm-floating-dialog__progress-title">Title</span>
        <span className="hm-floating-dialog__progress-percent">50%</span>
      </div>
      <div className="hm-floating-dialog__progress-row">
        <div className="hm-floating-dialog__track">
          <div className="hm-floating-dialog__track-value" />
        </div>
        <button
          type="button"
          className="hm-floating-dialog__close"
          aria-label="Close"
        >
          <span aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export { FloatingDialog, FloatingDialogButtonGroup }
