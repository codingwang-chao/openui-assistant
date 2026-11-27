import { cn } from "@/registry/design-system/lib/utils"

import "./ranking-hotlist-topbanner.css"

import maskSvgAsset from "@/registry/design-system/assets/image/chart-mask.svg"

// Next/Turbopack 的 SVG 导入是 { src }，Vite 下是 string；统一取出 URL。
const maskSvg = (maskSvgAsset as unknown as { src: string }).src

/* ─── Types ─── */

export interface RankingHotlistTopbannerProps {
  /** 主标题大字（如"热播榜"） */
  主标题?: string
  /** 顶部标签（如"HOT LIST"） */
  标签?: string
  /** 底部描述文字 */
  描述?: string
  /** 背景头图照片 URL（Pixso 37:56412 — 热歌榜.png，1144×600 @ -392,-150） */
  头图?: string
  /** 背景图 URL — 完整覆盖 360×244 区域，通过 SVG 蒙版实现底部弧形裁剪 */
  渐变图?: string
  /** 返回按钮点击回调 */
  on返回?: () => void
  className?: string
}

/* ─── Icon: Back (返回按钮) — Pixso 49:87 ─── */

function BackIcon() {
  return (
    <span className="ranking-hotlist-topbanner__back-icon" aria-hidden="true">
      {"󰣒"}
    </span>
  )
}

/* ─── Main Component ─── */

export function RankingHotlistTopbanner({
  主标题,
  标签,
  描述,
  头图,
  渐变图,
  on返回,
  className,
}: RankingHotlistTopbannerProps) {
  return (
    <div className={cn("ranking-hotlist-topbanner", className)}>
      {/* Background layer — Pixso 37:56408, 弧线蒙版 */}
      <div
        className="ranking-hotlist-topbanner__bg"
        style={{
          WebkitMaskImage: `url(${maskSvg})`,
          maskImage: `url(${maskSvg})`,
          WebkitMaskSize: "360px 244px",
          maskSize: "360px 244px",
          WebkitMaskPosition: "0 0",
          maskPosition: "0 0",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        }}
      >
        {/* 渐变底图 — Pixso 37:56410, 360×244 @ (0,0) */}
        {渐变图 ? (
          <img
            alt=""
            className="ranking-hotlist-topbanner__bg-gradient-img"
            src={渐变图}
          />
        ) : (
          <div className="ranking-hotlist-topbanner__bg-gradient" />
        )}

        {/* 头图照片 — Pixso 37:56412, 1144×600 @ (-392, -150) */}
        {头图 ? (
          <img alt="" className="ranking-hotlist-topbanner__bg-photo" src={头图} />
        ) : null}

        {/* 暗色遮罩 — 保证白字可读 */}
        <div className="ranking-hotlist-topbanner__bg-overlay" />
      </div>

      {/* Back button — 左上角，Pixso 49:87 */}
      <button
        aria-label="返回"
        className="ranking-hotlist-topbanner__back-btn"
        type="button"
        onClick={on返回}
      >
        <BackIcon />
      </button>

      {/* Text overlay */}
      <div className="ranking-hotlist-topbanner__text-group">
        {标签 && <span className="ranking-hotlist-topbanner__label">{标签}</span>}
        {主标题 && (
          <span className="ranking-hotlist-topbanner__heading">{主标题}</span>
        )}
        {描述 && <span className="ranking-hotlist-topbanner__desc">{描述}</span>}
      </div>
    </div>
  )
}

export default RankingHotlistTopbanner
