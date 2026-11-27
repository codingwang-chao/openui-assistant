import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { HTMLAttributes, ReactNode } from "react"

import { List } from "@/registry/design-system/blocks/list"
import { ListPhone } from "@/registry/design-system/components/Container/ListPhone"
import {
  DEFAULT_SHEET_SNAP_HEIGHTS,
  FloatingBindSheet,
} from "@/registry/design-system/components/Container/FloatingBindSheet"
import { cn } from "@/registry/design-system/lib/utils"
import { ListContainer } from "@/registry/design-system/container-components/ListContainer"

import "./floating-sheet-semi-modal.css"

type FloatingSheetSemiModalVariant = "browse" | "results" | "detail" | "list"

interface FloatingSheetSemiModalProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "title" | "children" | "content" | "draggable"
> {
  variant?: FloatingSheetSemiModalVariant
  title?: string
  children?: ReactNode
  bgColor?: string
  expandedBgColor?: string
  defaultHeight?: number
  minHeight?: number
  maxHeight?: number
  snapHeights?: readonly number[]
  showBackdrop?: boolean
  showClose?: boolean
  onClose?: () => void
  onHeightChange?: (height: number) => void
}

function FloatingSheetSemiModal({
  variant = "browse",
  title = "",
  children,
  bgColor,
  expandedBgColor = "var(--harmony-background-secondary, #f1f3f5)",
  defaultHeight = 434,
  minHeight = 149,
  maxHeight = 748,
  snapHeights = DEFAULT_SHEET_SNAP_HEIGHTS,
  showBackdrop = true,
  showClose = false,
  onClose,
  onHeightChange,
  className,
  ...props
}: FloatingSheetSemiModalProps) {
  const resolvedSnapHeights = useMemo(
    () => [...snapHeights].sort((a, b) => a - b),
    [snapHeights],
  )
  const expandedHeight =
    resolvedSnapHeights[resolvedSnapHeights.length - 1] ?? maxHeight
  const [currentHeight, setCurrentHeight] = useState(() =>
    getClosestHeight(defaultHeight, resolvedSnapHeights),
  )
  const bodyRef = useRef<HTMLDivElement>(null)
  const isExpanded = currentHeight >= expandedHeight - 1

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0
  }, [variant])

  const handleHeightChange = useCallback(
    (height: number) => {
      setCurrentHeight(height)
      onHeightChange?.(height)
    },
    [onHeightChange],
  )

  return (
    <div
      className={cn(
        "block-floating-sheet-semi-modal-shell",
        isExpanded && "block-floating-sheet-semi-modal-shell--expanded",
      )}
      data-expanded={isExpanded ? "true" : "false"}
    >
      {showBackdrop ? (
        <div
          className="block-floating-sheet-semi-modal__backdrop"
          aria-hidden="true"
        />
      ) : null}
      <FloatingBindSheet
        className={cn(
          "block-floating-sheet-semi-modal",
          isExpanded && "block-floating-sheet-semi-modal--solid",
          !title && !showClose && "block-floating-sheet-semi-modal--headerless",
          className,
        )}
        fixedToBottom
        draggable
        bgColor={isExpanded ? expandedBgColor : bgColor}
        defaultHeight={defaultHeight}
        minHeight={minHeight}
        maxHeight={maxHeight}
        snapHeights={resolvedSnapHeights}
        Title={title}
        content
        closeButtonLabel="关闭"
        onClose={onClose}
        onHeightChange={handleHeightChange}
        {...{ "Right icon": showClose }}
        {...props}
      >
        <div
          ref={bodyRef}
          className="block-floating-sheet-semi-modal__body"
          data-floating-panel-scroll
        >
          {children ?? <FloatingSheetSemiModalExample variant={variant} />}
        </div>
      </FloatingBindSheet>
    </div>
  )
}

function getClosestHeight(height: number, tiers: readonly number[]) {
  if (!tiers.length) return height
  return tiers.reduce(
    (closest, tier) =>
      Math.abs(tier - height) < Math.abs(closest - height) ? tier : closest,
    tiers[0],
  )
}

function FloatingSheetSemiModalExample({
  variant,
}: {
  variant: FloatingSheetSemiModalVariant
}) {
  if (variant === "results") return <ResultsSheetExample />
  if (variant === "detail") return <DetailSheetExample />
  if (variant === "list") return <ListSheetExample />
  return <BrowseSheetExample />
}

function BrowseSheetExample() {
  return (
    <>
      <ListContainer
        className="block-floating-sheet-semi-modal__chips"
        aria-label="推荐分类"
      >
        {["精选", "附近", "美食", "亲子", "城市漫步"].map((label, index) => (
          <span
            key={label}
            className={cn(
              "pixso-list-item",
              "block-floating-sheet-semi-modal__chip",
              index === 0 && "block-floating-sheet-semi-modal__chip--active",
            )}
          >
            {label}
          </span>
        ))}
      </ListContainer>

      <article className="block-floating-sheet-semi-modal__hero-card">
        <div
          className="block-floating-sheet-semi-modal__hero-media"
          aria-hidden="true"
        />
        <div className="block-floating-sheet-semi-modal__hero-copy">
          <p className="block-floating-sheet-semi-modal__eyebrow">今日精选</p>
          <h3>吃 brunch！好 chill！</h3>
          <p>适合周末慢慢逛的轻量路线，包含咖啡、甜点和附近散步点。</p>
          <span>圣家堂 等 12 个地点</span>
        </div>
      </article>

      <SheetSection title="随便拍都是杂志大片">
        <ListContainer className="block-floating-sheet-semi-modal__card-strip">
          {["森系徒步路线", "海边落日座位", "城市旧街转角"].map((title) => (
            <article
              key={title}
              className="pixso-list-item block-floating-sheet-semi-modal__small-card"
            >
              <div
                className="block-floating-sheet-semi-modal__small-thumb"
                aria-hidden="true"
              />
              <h4>{title}</h4>
              <p>约 3 小时 · 4 处推荐</p>
            </article>
          ))}
        </ListContainer>
      </SheetSection>

      <SheetSection title="附近也值得去">
        <ListContainer className="block-floating-sheet-semi-modal__list">
          {["桂房山雨", "云景露台", "湖畔咖啡"].map((name, index) => (
            <div key={name} className="pixso-list-item block-floating-sheet-semi-modal__row">
              <div className="block-floating-sheet-semi-modal__row-icon">
                {index + 1}
              </div>
              <div>
                <strong>{name}</strong>
                <span>
                  {index + 1}.2 公里 · 评分 4.{8 - index}
                </span>
              </div>
            </div>
          ))}
        </ListContainer>
      </SheetSection>
    </>
  )
}

function ResultsSheetExample() {
  return (
    <>
      <div className="block-floating-sheet-semi-modal__toolbar">
        <span>附近推荐</span>
        <button type="button">排序</button>
      </div>
      <p className="block-floating-sheet-semi-modal__summary">
        找到 18 个适合现在出发的地点
      </p>
      <ListContainer className="block-floating-sheet-semi-modal__result-list">
        {["安静咖啡馆", "亲子公园", "晚餐小馆", "城市展览"].map(
          (title, index) => (
            <article
              key={title}
              className="pixso-list-item block-floating-sheet-semi-modal__result-card"
            >
              <div
                className="block-floating-sheet-semi-modal__result-thumb"
                aria-hidden="true"
              />
              <div>
                <h4>{title}</h4>
                <p>
                  {600 + index * 220} 米 · 营业中 · 适合停留 {index + 1} 小时
                </p>
                <span>根据距离、人流和你的偏好推荐</span>
              </div>
            </article>
          ),
        )}
      </ListContainer>
    </>
  )
}

function DetailSheetExample() {
  return (
    <>
      <header className="block-floating-sheet-semi-modal__detail-header">
        <p>路线详情</p>
        <h3>城市慢行开局路线</h3>
        <span>5 公里 · 8 处推荐 · 约 3 小时</span>
      </header>
      <article className="block-floating-sheet-semi-modal__note-card">
        <strong>为什么适合现在出发</strong>
        <p>路线避开拥堵区域，并优先串联阴凉步道、休息点和轻餐地点。</p>
      </article>
      <SheetSection title="行程要点">
        <ListContainer className="block-floating-sheet-semi-modal__list">
          {["先到河岸步道热身", "中段安排咖啡休息", "傍晚进入展览街区"].map(
            (text) => (
              <div key={text} className="pixso-list-item block-floating-sheet-semi-modal__row">
                <div className="block-floating-sheet-semi-modal__row-dot" />
                <div>
                  <strong>{text}</strong>
                  <span>可根据天气和体力调整</span>
                </div>
              </div>
            ),
          )}
        </ListContainer>
      </SheetSection>
    </>
  )
}

function ListSheetExample() {
  return (
    <div className="block-floating-sheet-semi-modal__list-layout">
      <div className="services-setting-section-title">数据和隐私</div>
      <List
        variant="grouped"
        className="services-setting-data-privacy"
        footnote="了解我们如何使用您的数据"
      >
        <ListPhone title="个性化推荐" right="Arrow" rightText="" divider />
        <ListPhone title="分析与改进" right="Arrow" rightText="" divider />
        <ListPhone title="权限管理" right="Arrow" rightText="" divider />
        <ListPhone title="自定义列表" right="Arrow" rightText="" divider />
        <ListPhone title="更多" right="Arrow" rightText="" divider={false} />
      </List>

      <List variant="grouped">
        <ListPhone
          title={
            <span className="services-setting-page__title-with-dot">
              业务与隐私的声明
              <span
                className="services-setting-page__red-dot"
                aria-label="重要"
              />
            </span>
          }
          right="Arrow"
          rightText=""
          divider
        />
        <ListPhone
          title="第三方共享信息清单"
          right="Arrow"
          rightText=""
          divider
        />
        <ListPhone title="第三方 SDK 列表" right="Arrow" rightText="" divider />
        <ListPhone
          title="已收集个人信息清单"
          right="Arrow"
          rightText=""
          divider
        />
        <ListPhone title="隐私声明摘要" right="Arrow" rightText="" divider />
        <ListPhone
          title="自定义列表"
          right="Arrow"
          rightText=""
          divider={false}
        />
      </List>

      <div className="services-setting-section-title">更多</div>
      <List variant="grouped" className="services-setting-more">
        <ListPhone
          title="应用服务模式"
          right="Arrow"
          rightText="全量模式"
          divider
        />
        <ListPhone title="服务管理" right="Menu select" divider />
        <ListPhone title="其他" right="Arrow" rightText="" divider={false} />
      </List>

      <List variant="grouped">
        <ListPhone
          title={
            <span className="services-setting-page__title-with-dot">
              关于
              <span
                className="services-setting-page__red-dot"
                aria-label="重要"
              />
            </span>
          }
          right="Arrow"
          rightText="版本 1.0.0"
          divider
        />
        <ListPhone
          title="服务协议与规则"
          right="Arrow"
          rightText=""
          divider={false}
        />
      </List>
    </div>
  )
}

function SheetSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="block-floating-sheet-semi-modal__section">
      <h3>{title}</h3>
      {children}
    </section>
  )
}

export { FloatingSheetSemiModal }
export type { FloatingSheetSemiModalProps, FloatingSheetSemiModalVariant }
