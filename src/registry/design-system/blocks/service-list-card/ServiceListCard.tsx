import type { ReactNode } from "react"
import { cn } from "@/registry/design-system/lib/utils"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { Divider } from "@/registry/design-system/components/Views/Divider"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"
import "./service-list-card.css"

/* ─── Types ─── */

export interface ServiceListCardItem {
  /** Unique identifier for the list item */
  id: string
  /** Left-side icon (24×24) */
  icon: ReactNode
  /** Primary label text */
  label: string
  /** Whether to show a red dot badge after the label */
  hasBadge?: boolean
  /** Right-side supplementary text (e.g. "3 张新到", "2000 金币") */
  rightText?: string
  /** Click handler for the row; if provided the row becomes clickable */
  onClick?: () => void
}

export interface ServiceListCardProps {
  items: ServiceListCardItem[]
  className?: string
}

/* ─── Inline SVG Icons ─── */

function CouponIcon() {
  return <HMSymbolIcon name="list_square_bill" size={24} />
}

function CoinIcon() {
  return <HMSymbolIcon name="calculator_1" size={24} />
}

function TicketIcon() {
  return <HMSymbolIcon name="text_clipboard" size={24} />
}

function DocumentIcon() {
  return <HMSymbolIcon name="doc_text" size={24} />
}

/* ─── Default Data ─── */

/** Build default items lazily inside the component to avoid module-level JSX
 *  that Storybook's CodeGenerator cannot serialise via react-docgen. */
function buildDefaultItems(): ServiceListCardItem[] {
  return [
    { id: "coupon", icon: <CouponIcon />, label: "优惠券", hasBadge: true, rightText: "3 张新到" },
    { id: "coin", icon: <CoinIcon />, label: "金币", rightText: "2000 金币" },
    { id: "benefit", icon: <TicketIcon />, label: "权益兑换" },
    { id: "record", icon: <DocumentIcon />, label: "消费记录" },
  ]
}

/* ─── Component ─── */

/** 服务列表卡片 — 公共区列表卡片，从 services-me 页面拆分 */
function ServiceListCard({ items, className, ...props }: ServiceListCardProps) {
  const resolvedItems = items ?? buildDefaultItems()
  return (
    <ListContainer className={cn("service-list-card", className)} data-component="ServiceListCard" {...props}>
      {resolvedItems.map((item, index) => (
        <div
          key={item.id}
          className={cn("pixso-list-item", "service-list-card__row", item.onClick && "service-list-card__row--clickable")}
          role={item.onClick ? "button" : undefined}
          tabIndex={item.onClick ? 0 : undefined}
          onClick={item.onClick}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && item.onClick) {
              e.preventDefault()
              item.onClick()
            }
          }}
        >
          <div className="service-list-card__left">
            <span className="service-list-card__icon" aria-hidden="true">{item.icon}</span>
            <span className="service-list-card__label">{item.label}</span>
            {item.hasBadge && <span className="service-list-card__badge" role="status" aria-label="有更新" />}
          </div>
          <div className="service-list-card__right">
            {item.rightText && <span className="service-list-card__right-text">{item.rightText}</span>}
            <HMSymbolIcon name="chevron_right" size={16} className="service-list-card__chevron" aria-hidden="true" />
          </div>
          {index < resolvedItems.length - 1 && (
            <Divider 尺寸="0.5" className="service-list-card__divider" aria-hidden="true" />
          )}
        </div>
      ))}
    </ListContainer>
  )
}

export { ServiceListCard }
