import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { Divider } from "@/registry/design-system/components/Views/Divider"

import "./identity-card.css"

export interface IdentityCardProps {
  avatarInitial?: string
  username?: string
  subtitle?: string
}

function ChevronRightIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={className} name="chevron_right" size={14} />
}

/** 用户信息卡片：头像、昵称、会员状态 (328×128px) */
function IdentityCard({
  avatarInitial = "C",
  username = "Christopher",
  subtitle = "海量专属曲库任意畅听",
}: IdentityCardProps) {
  return (
    <div className="mine-zhibanji__identity">
      <div className="mine-zhibanji__identity-avatar-row">
        <div className="mine-zhibanji__identity-avatar">{avatarInitial}</div>
        <span className="mine-zhibanji__identity-name">{username}</span>
      </div>
      <Divider 尺寸="0.5" className="mine-zhibanji__identity-divider" aria-hidden="true" />
      <div className="mine-zhibanji__identity-member-row">
        <div className="mine-zhibanji__identity-member-info">
          <span className="mine-zhibanji__identity-subtitle">{subtitle}</span>
          <ChevronRightIcon className="mine-zhibanji__identity-arrow" />
        </div>
        <button className="mine-zhibanji__identity-member-btn">
          会员管理
        </button>
      </div>
    </div>
  )
}

export { IdentityCard, ChevronRightIcon }
