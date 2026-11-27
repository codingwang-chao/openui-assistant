import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { GridContainer } from "@/registry/design-system/container-components/GridContainer"

import "./common-services.css"

/* ─── Types ─── */

export interface ServiceItem {
  id: string
  label: string
  isMore?: boolean
}

export interface CommonServicesProps {
  /** 服务项列表 */
  services?: ServiceItem[]
  /** 服务项点击回调 */
  onServiceClick?: (serviceId: string) => void
}

/* ─── Default Data ─── */

const DEFAULT_SERVICES: ServiceItem[] = [
  { id: "service-1", label: "XXXX" },
  { id: "service-2", label: "XXXX" },
  { id: "service-3", label: "XXXX" },
  { id: "service-4", label: "XXXX" },
  { id: "service-5", label: "XXXX" },
  { id: "service-6", label: "XXXX" },
  { id: "service-7", label: "XXXX" },
  { id: "service-more", label: "更多", isMore: true },
]

/* ─── Component ─── */

/** 常用服务宫格卡片 — 从 services-me 页面拆分 */
function CommonServices({
  services = DEFAULT_SERVICES,
  onServiceClick,
}: CommonServicesProps) {
  return (
    <div className="common-services">
      <h3 className="common-services__title">常用服务</h3>
      <GridContainer className="common-services__grid">
        {services.map((service) => (
          <button
            key={service.id}
            className="pixso-grid-item common-services__item"
            onClick={() => onServiceClick?.(service.id)}
          >
            {service.isMore ? (
              <HMSymbolIcon name="dot_grid_2x2" size={28} />
            ) : (
              <HMSymbolIcon name="star" size={28} />
            )}
            <span className="common-services__label">
              {service.label}
            </span>
          </button>
        ))}
      </GridContainer>
    </div>
  )
}

export { CommonServices }
