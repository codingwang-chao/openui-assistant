import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import npsIllustrationAsset from "./assets/nps-illustration.png"
const npsIllustration = (npsIllustrationAsset as unknown as { src: string }).src
import "./feedback-card.css"

/* ─── Types ─── */

export interface FeedbackCardProps {
  className?: string
  /** 卡片标题 */
  title?: string
  /** 卡片描述 */
  description?: string
  /** 插图图片地址 */
  illustrationSrc?: string
  /** 插图 alt 文本 */
  illustrationAlt?: string
  /** 关闭按钮点击回调 */
  onClose?: () => void
}

/* ─── Close Icon SVG ─── */

function CloseIcon() {
  return <HMSymbolIcon name="xmark" size={16} />
}

/* ─── Component ─── */

/** 产品体验反馈卡片 — 从「我的」页面拆分 */
function FeedbackCard({
  className,
  title = "产品体验反馈",
  description = "让XXXX为你提供更好的体验",
  illustrationSrc = npsIllustration,
  illustrationAlt = "",
  onClose,
}: FeedbackCardProps) {
  return (
    <div className={cn("feedback-card", className)}>
      <div className="feedback-card__content">
        <h3 className="feedback-card__title">{title}</h3>
        <p className="feedback-card__desc">{description}</p>
      </div>
      <img
        src={illustrationSrc}
        alt={illustrationAlt}
        className="feedback-card__illustration"
      />
      {/* Close button — top-right corner */}
      <button
        className="feedback-card__close"
        onClick={onClose}
        aria-label="关闭"
      >
        <CloseIcon />
      </button>
    </div>
  )
}

export { FeedbackCard }
export { CloseIcon }
