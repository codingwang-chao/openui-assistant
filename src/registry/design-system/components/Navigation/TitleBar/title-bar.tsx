import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  JSX,
  MouseEventHandler,
  ReactNode,
} from "react"
import { cva } from "class-variance-authority"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import {
  titleBarCategories,
  titleBarIconOptions,
  titleBar通透度Options,
} from "./title-bar.constants"

const frameVariants = cva("w-[328px] max-w-full text-[color:var(--harmony-font-primary)]", {
  variants: {
    category: {
      "normal-phone": "flex min-h-14 items-center gap-2",
      "secondary page-phone": "flex min-h-14 items-center gap-2",
      "drawer-phone": "flex min-h-14 items-center gap-2",
      "title with icons-phone": "flex min-h-[137px] items-center gap-2",
    },
  },
  defaultVariants: {
    category: "normal-phone",
  },
})

const iconButtonVariants = cva(
  "inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[color:var(--harmony-comp-background-tertiary)] text-[color:var(--harmony-icon-primary)] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[color:var(--harmony-interactive-focus)] disabled:pointer-events-none disabled:opacity-40",
)

export type TitleBarCategory = (typeof titleBarCategories)[number]
export type TitleBarIcon = (typeof titleBarIconOptions)[number]
export type TitleBar通透度 = (typeof titleBar通透度Options)[number]
export type TitleBar属性1 = "icon with title" | "icon with head"
export type TitleBarTitleLeftSize = "big title+subtitle"
export type TitleBarHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6
export type TitleBarLeadingKind = "back" | "drawer"

const headingTags = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
} satisfies Record<TitleBarHeadingLevel, keyof JSX.IntrinsicElements>

type TitleBarButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children" | "disabled" | "onClick" | "type"
>

export interface TitleBarAction {
  id?: string
  icon: ReactNode
  label: string
  onClick?: MouseEventHandler<HTMLButtonElement>
  disabled?: boolean
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"]
  buttonProps?: TitleBarButtonProps
}

export interface TitleBarLeadingAction {
  kind?: TitleBarLeadingKind
  icon?: ReactNode
  label: string
  onClick?: MouseEventHandler<HTMLButtonElement>
  disabled?: boolean
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"]
  buttonProps?: TitleBarButtonProps
}

export type TitleBarProps = ComponentPropsWithoutRef<"header"> & {
  category?: TitleBarCategory
  title?: string
  subtitleText?: string
  subtitle?: boolean
  headingLevel?: TitleBarHeadingLevel
  leadingAction?: TitleBarLeadingAction | null
  actions?: TitleBarAction[]
  /** Pixso `.Items` → `Icon` (1|2|3). 预览模式下的右侧图标按钮数量。生产环境优先使用 `actions`。 */
  Icon?: TitleBarIcon
  /** Pixso `.Items` → `通透度`。图标按钮材质透明度。 */
  通透度?: TitleBar通透度
  /** Pixso `.icon left` → `属性 1`。左侧图标区模式。 */
  属性1?: TitleBar属性1
  titleLeftSize?: TitleBarTitleLeftSize
  /**
   * @deprecated 向后兼容旧 stories/specs。已由 `Icon` 和 `属性1` 替代。
   */
  rightIcon?: boolean
  /** @deprecated 向后兼容旧 stories/specs。已由 `属性1` 替代。 */
  leftIcon?: boolean
}

type ResolvedTitleBarProps = {
  actions: TitleBarAction[]
  category: TitleBarCategory
  headingLevel: TitleBarHeadingLevel
  通透度?: TitleBar通透度
  leadingAction?: TitleBarLeadingAction
  subtitle: boolean
  subtitleText: string | undefined
  title: string | undefined
  titleLeftSize?: TitleBarTitleLeftSize
}

function TitleBarActionButton({
  buttonProps,
  className,
  disabled,
  icon,
  label,
  onClick,
  type = "button",
}: TitleBarAction & { className?: string }) {
  return (
    <button
      aria-label={label}
      className={cn(iconButtonVariants(), className)}
      disabled={disabled}
      onClick={onClick}
      title={label}
      type={type}
      {...buttonProps}
    >
      <span aria-hidden="true" className="inline-flex size-6 items-center justify-center [&_svg]:size-6 [&_svg]:shrink-0">
        {icon}
      </span>
    </button>
  )
}

function TitleBarLeadingButton({
  kind = "back",
  icon,
  label,
  ...rest
}: TitleBarLeadingAction) {
  const fallbackIcon = kind === "drawer" ? <HMSymbolIcon name="list_bullet" size={24} /> : <HMSymbolIcon name="chevron_left" size={24} />

  return (
    <TitleBarActionButton
      {...rest}
      className="shrink-0"
      icon={icon ?? fallbackIcon}
      label={label}
    />
  )
}

function TitleBarTitle({
  category,
  headingLevel,
  subtitle,
  subtitleText,
  title,
}: Pick<ResolvedTitleBarProps, "category" | "headingLevel" | "subtitle" | "subtitleText" | "title">) {
  const HeadingTag = headingTags[headingLevel]
  const isBigTitle = category === "title with icons-phone"
  const titleClassName = isBigTitle
    ? "text-[30px] leading-10"
    : subtitle
      ? "text-[20px] leading-7"
      : "text-[26px] leading-[35px]"

  // Real copy is a precondition: the component never invents placeholder text.
  const hasTitleText = typeof title === "string" && title.trim().length > 0
  const hasSubtitleText =
    typeof subtitleText === "string" && subtitleText.trim().length > 0

  const subtitleEl =
    subtitle && hasSubtitleText ? (
      <p className="truncate text-[14px] leading-[19px] tracking-[0px] text-[color:var(--harmony-font-secondary)]">
        {subtitleText}
      </p>
    ) : null

  const titleEl = hasTitleText ? (
    <HeadingTag className={cn("truncate font-bold tracking-[0px] text-[color:var(--harmony-font-primary)]", titleClassName)}>
      {title}
    </HeadingTag>
  ) : null

  return (
    <div className={cn("min-w-0 flex-1", isBigTitle && "flex flex-col gap-[2px]")}>
      {isBigTitle ? (
        <>
          {subtitleEl}
          {titleEl}
        </>
      ) : (
        <>
          {titleEl}
          {subtitleEl}
        </>
      )}
    </div>
  )
}

function createPreviewActions(count: TitleBarIcon) {
  return Array.from({ length: count }, (_, index) => ({
    id: `preview-${index + 1}`,
    icon: <HMSymbolIcon name="circle_dashed" size={24} />,
    label: `Action ${index + 1}`,
  }))
}

function resolveLeadingAction({
  category,
  leadingAction,
  leftIcon,
}: Pick<TitleBarProps, "category" | "leadingAction" | "leftIcon">) {
  if (leadingAction === null) {
    return undefined
  }

  if (leadingAction) {
    return leadingAction
  }

  if (category === "secondary page-phone") {
    return leftIcon === false ? undefined : { kind: "back" as const, label: "Back" }
  }

  if (category === "drawer-phone") {
    return leftIcon === false ? undefined : { kind: "drawer" as const, label: "Drawer" }
  }

  return undefined
}

function resolveActions({
  actions,
  Icon,
  rightIcon,
}: Pick<TitleBarProps, "actions" | "Icon" | "rightIcon">) {
  if (actions) {
    return actions.slice(0, 3)
  }

  if (rightIcon === false || Icon === undefined) {
    return []
  }

  return createPreviewActions(Icon)
}

function normalizeProps({
  actions,
  category = "normal-phone",
  headingLevel = 1,
  Icon,
  通透度,
  leadingAction,
  leftIcon,
  rightIcon,
  subtitle = false,
  subtitleText,
  title,
  titleLeftSize,
}: TitleBarProps): ResolvedTitleBarProps {
  const resolvedSubtitle = category === "title with icons-phone" ? subtitle : subtitle

  return {
    actions: resolveActions({ actions, Icon, rightIcon }),
    category,
    headingLevel,
    通透度,
    leadingAction: resolveLeadingAction({ category, leadingAction, leftIcon }),
    subtitle: resolvedSubtitle,
    subtitleText,
    title,
    titleLeftSize,
  }
}

export function TitleBar({
  actions,
  category = "normal-phone",
  className,
  headingLevel,
  Icon,
  通透度,
  leadingAction,
  leftIcon,
  rightIcon,
  subtitle,
  subtitleText,
  title,
  titleLeftSize,
  ...props
}: TitleBarProps) {
  const normalized = normalizeProps({
    actions,
    category,
    headingLevel,
    Icon,
    通透度,
    leadingAction,
    leftIcon,
    rightIcon,
    subtitle,
    subtitleText,
    title,
    titleLeftSize,
  })

  const actionButtons = normalized.actions.map((action) => (
    <TitleBarActionButton key={action.id ?? action.label} {...action} />
  ))

  if (normalized.category === "title with icons-phone") {
    return (
      <header
        className={cn(frameVariants({ category: normalized.category }), className)}
        data-category={normalized.category}
        data-通透度={normalized.通透度}
        data-title-left-size={normalized.titleLeftSize}
        data-subtitle={normalized.subtitle}
        {...props}
      >
        <TitleBarTitle
          category={normalized.category}
          headingLevel={normalized.headingLevel}
          subtitle={normalized.subtitle}
          subtitleText={normalized.subtitleText}
          title={normalized.title}
        />
        {actionButtons.length > 0 ? (
          <div className="flex shrink-0 items-center gap-2">{actionButtons}</div>
        ) : null}
      </header>
    )
  }

  return (
    <header
      className={cn(frameVariants({ category: normalized.category }), className)}
      data-category={normalized.category}
      data-通透度={normalized.通透度}
      data-subtitle={normalized.subtitle}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {normalized.leadingAction ? <TitleBarLeadingButton {...normalized.leadingAction} /> : null}
        <TitleBarTitle
          category={normalized.category}
          headingLevel={normalized.headingLevel}
          subtitle={normalized.subtitle}
          subtitleText={normalized.subtitleText}
          title={normalized.title}
        />
      </div>
      {actionButtons.length > 0 ? <div className="flex items-center gap-2">{actionButtons}</div> : null}
    </header>
  )
}
