import { cn } from "@/registry/design-system/lib/utils"

import { StatusBar } from "@/registry/design-system/components/Publis/StatusBar/StatusBar"
import { TitleBar } from "@/registry/design-system/components/Navigation/TitleBar/title-bar"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon/hmsymbol-icon"

import "./ranking-topbanner.css"

export interface RankingTopbannerProps {
  /** 头图横幅 URL (header 区域背景图, 360×237, Pixso #illustration_top banner-long) */
  头图?: string
  /** 插图主标题 (Pixso 36:37056, 30px/900/gold, 默认"综合排行榜") */
  主标题?: string
  /** 插图描述 (Pixso 36:37057, 12px/400/gold×0.6) */
  描述?: string
  /** 页面标题 (TitleBar 显示文字) */
  页面标题?: string
  /** 页面副标题 (TitleBar subtitle) */
  页面副标题?: string
  /** 标题栏返回按钮回调 */
  on返回?: () => void
  /** 标题栏右侧按钮回调 (搜索) */
  on右侧按钮点击?: () => void
  /** 自定义类名 */
  className?: string
}

export function RankingTopbanner({
  头图,
  主标题 = "综合排行榜",
  描述 = "-根据榜单实时热度得出排名-",
  页面标题 = " ",
  页面副标题 = "排行榜",
  on返回,
  on右侧按钮点击,
  className,
}: RankingTopbannerProps) {
  return (
    <div className={cn("rtb02-page", className)}>
      <div className="rtb02-header">
        {/* 背景图 — Pixso #illustration_top banner-long, 360×237, absolute 填满 */}
        {头图 && (
          <img
            src={头图}
            alt=""
            className="rtb02-header-bg"
          />
        )}

        {/* 状态栏 — StatusBar (DSL: ColorModeDark)，位于头部最顶部 */}
        <div className="rtb02-header-statusbar">
          <StatusBar {...{ "Color Mode": "Dark" }} />
        </div>

        {/* 标题栏 — Pixso 36:37060 TitleBar-secondary page-Phone (328×56)
            左侧: 返回按钮 (chevron_left)
            右侧: 搜索按钮 (magnifyingglass)
            fillPaints: #FFFFFF → dark 模式 CSS 变量覆写 */}
        <div className="rtb02-header-titlebar" data-theme="dark">
          <TitleBar
            title={页面标题}
            subtitle={Boolean(页面副标题)}
            subtitleText={页面副标题}
            category="secondary page-phone"
            通透度="材质-强"
            leadingAction={{
              kind: "back",
              label: "返回",
              icon: (
                <HMSymbolIcon
                  name="chevron_left"
                  size={24}
                  className="rtb02-titlebar-icon"
                />
              ),
              onClick: on返回,
            }}
            actions={[
              {
                id: "search",
                label: "搜索",
                icon: (
                  <HMSymbolIcon
                    name="magnifyingglass"
                    size={24}
                    className="rtb02-titlebar-icon"
                  />
                ),
                onClick: on右侧按钮点击,
              },
            ]}
          />
        </div>

        {/* 插图 — Pixso 69:225 #illustration_title (221.25×63.45px)
            69:226 icon_font "编组 6" 麦穗 (SVG 矢量 69:227+69:249)
            + 69:271 主标题 (30px/900/gold/LS:1)
            + 69:272 描述 (12px/400/gold×0.6/LH:17/LS:1) */}
        <div className="rtb02-header-illustration">
          {/* 麦穗装饰 — Pixso 69:226 icon_font → SVG 矢量对 */}
          <div className="rtb02-wheat-group" aria-hidden="true">
            <div className="rtb02-wheat rtb02-wheat--left" />
            <div className="rtb02-wheat rtb02-wheat--right" />
          </div>
          <h1 className="rtb02-header-title">{主标题}</h1>
          <p className="rtb02-header-desc">{描述}</p>
        </div>
      </div>
    </div>
  )
}

export default RankingTopbanner
