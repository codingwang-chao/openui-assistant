/* eslint-disable react-refresh/only-export-components */
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEventHandler,
  type RefObject,
} from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./stat.css"

/**
 * 一个指标：数字、数字衡量的是什么，以及附着在它上面的小字。
 *
 * ## 它不绘制自己的容器
 *
 * 没有背景、内边距、圆角、阴影。同一种内容会以裸排、发丝线分隔的一行、
 * 三个共享一张卡、各占一张卡、深色圆角块等形态出现 —— **五种容器，一种内容**，
 * 所以容器属于调用方。它自己拥有的只有字号阶梯、墨色、行与行之间的间距，
 * 以及上下 8px 的外部空气（`my-2`）。这 8px 不是容器：它是指标自己的留白，
 * 让一行 Stat 不会紧贴外层卡片的边。需要贴边时调用方写 `my-0`。
 *
 * ## 没有尺寸轴，单位仍然是数值的一半
 *
 * 数字大小由调用方在 `StatValue` 上传 `text-*` 决定。`StatUnit` 与 `StatTotal`
 * 嵌套在数值内部，并用 `em` 定尺寸，因此会跟随调用方选的任何字号 —— 见
 * `stat.css` 里的 `--stat-suffix-scale`。
 *
 * `StatTotal` 与 `StatUnit` 同样嵌套：它的大小必须跟随数值。“428 kWh”是一个量，
 * “51 / 270”是一个值与它的上限；语义差异由插槽名承载，嵌套只解决“相对谁”。
 *
 * ## 默认从起始边对齐
 *
 * label、value、caption 从 Stat 盒子的起始边悬挂。这正是指标在卡片里的读法
 * （左上小字、下面大数字、再下面说明），也是让一列指标对齐同一条左边线的原因。
 *
 * 居中属于布局，就留在布局层：单独一个居中 Stat（环形、仪表、图标在上）只差一个
 * `className="items-center text-center"`。它不是 variant、不是插槽、不是语义树。
 *
 * ## 它本身不可交互
 *
 * 没有 `onClick`、没有 `button`。指标通常需要可点，但那是容器的职责：让整张卡可点，
 * 或在旁边放一个动作。唯一例外是 `StatValue.onValueActivate`：手机上被截断的数值
 * 否则无法查看完整内容。
 *
 * ## 彩色卡片上的墨色
 *
 * 背景自己声明墨色方向。任何在主题 `--card` / `--background` 之外绘制底色的元素
 * （调用方的渐变、照片、彩色卡片）在**绘制它的那个元素**上写
 * `data-ink="light" | "dark"`，其中每个 Stat 都会改用 on-media 墨色对：
 * 深色底用白色 1 / 0.6，浅色底用黑色 0.898 / 0.6。
 *
 * 未声明时墨色跟随应用主题，这在明暗两种模式下的 `--card` / `--background` 上都正确。
 * 这也是最安全的默认值：没人描述过的背景，绝大多数情况下就是主题表面。
 *
 * 声明，而不是探测：绘制者已经知道答案，让它说出来即可。
 */
export type StatProps = ComponentProps<"div">

export function Stat({ className, ...props }: StatProps) {
  return (
    <div
      className={cn(
        "hm-stat my-2 flex min-w-0 flex-col items-start gap-1 text-left",
        className,
      )}
      data-slot="stat"
      {...props}
    />
  )
}

/**
 * 文案上方的主要视觉 —— 通常是图标，但刻意允许放调用方拥有的任意视觉元素。
 * 与 `StatIcon` 不同，它独占一行，且不会把视觉压到 12px 的标签尺寸。
 *
 * 它只负责对齐。视觉的大小与处理归调用方：纯字形、头像、环形进度都成立，
 * 假装它们共享一个尺寸只会把这个插槽变成三个 variant。
 */
export function StatVisual({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
      data-slot="stat-visual"
      {...props}
    />
  )
}

/**
 * 标签前的内容 —— 一个图标，或标记该数值属于哪条序列的彩色圆点。
 *
 * 它故意接收任意 children：字形与圆点是同一个插槽的两种填充，而不是两个组件。
 * `data-icon="inline-start"` 是图标库既有的前导字形标记，读起来与别处一致。
 *
 * 注意：库内图标（`HMSymbolIcon`）用内联样式定尺寸，这里无法用 CSS 覆盖。
 * 要让前导图标落在与标签相同的 12px 阶梯上，请传 `size={12}`。
 */
export function StatIcon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        "text-[length:var(--harmony-font-size-body-s)]",
        className,
      )}
      data-icon="inline-start"
      data-slot="stat-icon"
      {...props}
    />
  )
}

/**
 * 数字衡量的是什么。辅助文案在整个复合组件里统一是 12px 阶梯。
 */
export function StatLabel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-1",
        // 尾部的 `StatBadge` 要贴在标签行的末端，而末端只在整行铺满时才存在；
        // 否则 `items-start` 会让它贴住文字。
        "has-[[data-slot=stat-badge]]:w-full",
        "text-[length:var(--harmony-font-size-body-s)] leading-4",
        "text-[color:var(--stat-ink-muted,var(--harmony-font-secondary))]",
        className,
      )}
      data-slot="stat-label"
      {...props}
    />
  )
}

/**
 * 标签行末尾的标记 —— 例如 `+12%` 的变化角标，或任何小状态片。
 * 它放在 `StatLabel` 内部，并把自己钉在行的末端，让标签与它的变化读在同一行。
 *
 * 它是一个插槽，不是一个 badge：调用方把 `Badge`（或纯文本）放进来，
 * 就像 `StatIcon` 里放图标一样。
 */
export function StatBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn("ml-auto inline-flex shrink-0 items-center", className)}
      data-slot="stat-badge"
      {...props}
    />
  )
}

export type StatValueFormat = "numeric" | "range" | "phrase" | "status"

/** `StatValue.valueFormat` 的可选值，供 Storybook controls 与调用方共用。 */
export const statValueFormatOptions: StatValueFormat[] = [
  "numeric",
  "range",
  "phrase",
  "status",
]

/**
 * 数值插槽的四种形态。
 *
 * `numeric` 与 `range` 刻意共用同一条规则 —— 数字与区间渲染完全相同；
 * 区别只在于 `range` 承诺不会在两端之间断行。`phrase` 是唯一允许换行的形态，
 * 并且从小一号的阶梯起步，让中文短语有机会停在一行。
 */
const statValueFormatClasses: Record<StatValueFormat, string> = {
  numeric:
    "block truncate text-[length:var(--harmony-font-size-title-m)] leading-[1.25]",
  range:
    "block truncate text-[length:var(--harmony-font-size-title-m)] leading-[1.25]",
  phrase: cn(
    "line-clamp-2 break-words text-balance whitespace-normal",
    "text-[length:var(--harmony-font-size-title-s)] leading-[1.4]",
  ),
  status:
    "block truncate text-[length:var(--harmony-font-size-title-s)] leading-[1.25]",
}

/**
 * 被单行截断的元素是否真的在截断内容？
 *
 * `text-overflow: ellipsis` 在 CSS 里隐藏了溢出，但 DOM 不会说它是否发生。
 * 数值插槽需要这个答案来决定“查看完整数值”的入口是否成立：
 * 短数值必须保持纯文本，不能变成一个只重复同一句话的控件。
 *
 * 用 `scrollWidth` / `clientWidth` 测量。盒子和文字可以各自变化互不影响
 * （同宽下更长的值、或晚到的 web font），因此同时监听 `ResizeObserver`、
 * 子节点变更和 document 的字体加载。`+1` 是常见的亚像素保护。
 * 默认 `false`（未截断），即 SSR 与首帧看到的状态。
 */
function useIsOverflowing(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
): boolean {
  const [overflowing, setOverflowing] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!enabled || !node) {
      setOverflowing(false)
      return
    }

    const measure = () => {
      setOverflowing(node.scrollWidth > node.clientWidth + 1)
    }

    measure()

    if (typeof ResizeObserver === "undefined") return

    const resize = new ResizeObserver(measure)
    resize.observe(node)

    // ResizeObserver 只盯盒子，不盯盒内的文字：同宽下把 "18" 换成 "18–28°C"
    // 只改变 scrollWidth。
    const text = new MutationObserver(measure)
    text.observe(node, { childList: true, characterData: true, subtree: true })

    // 晚到的 webfont 会改变行宽，却完全没有 DOM 变化。
    let cancelled = false
    void document.fonts?.ready.then(() => {
      if (!cancelled) measure()
    })

    return () => {
      cancelled = true
      resize.disconnect()
      text.disconnect()
    }
  }, [enabled, ref])

  return overflowing
}

export interface StatValueProps extends ComponentProps<"div"> {
  /**
   * 这是哪一种数值。四种形态的区别在于起始字号，以及列宽不足时如何让位：
   *
   *   numeric  数字 —— 单行，24px，不换行
   *   range    区间 —— 与 numeric 同形，声明出来是为了让“两端之间不断行”成为规则
   *   phrase   词语 —— 20px，最多两行均衡折行
   *   status   短判断 —— 20px，单行，颜色由调用方给
   *
   * 这是数值插槽上的呈现轴，不是 `Stat` 的尺寸轴：容器仍归调用方，
   * `StatUnit` 仍以 `em` 折半，跟随这里选的任何字号。
   */
  valueFormat?: StatValueFormat
  /**
   * 被截断的数值被激活时调用。省略则为普通文本。
   * 只在会截断的形态（`phrase` 不会）且确实被截断时生效。
   */
  onValueActivate?: () => void
  /** 激活控件的可访问名称；省略时使用可见的数值文本。 */
  activateLabel?: string
}

/**
 * 数字。用 `tabular-nums`：轮询实时数据的指标如果没有它，每次刷新都会让整行重排。
 *
 * ## 它是块级元素，这一点是承重的
 *
 * `flex` 容器无法给自己的文本打省略号 —— 文本变成匿名 flex item，`text-overflow`
 * 被忽略 —— 比列宽更宽的中文数值要么溢出到下一列，要么断成参差的多行。
 * 块级形态才能拿到真正的省略号；行内的 `StatUnit` / `StatTotal` 本身就在基线上，
 * 原来的 4px `gap-1` 现在是行内 `ml-1`。
 *
 * ## 截断后的入口是可选的
 *
 * `Stat` 刻意不渲染任何控件。唯一的例外很窄也很明确：传 `onValueActivate`，
 * 并且**只在数值确实被省略时**，这个插槽变成可键盘访问的按钮并调用它。
 * 短数值保持纯文本，调用方可以给一行里每个 Stat 都传同一个回调。
 */
export function StatValue({
  className,
  valueFormat = "numeric",
  onValueActivate,
  activateLabel,
  onClick,
  onKeyDown,
  children,
  ...props
}: StatValueProps) {
  const ref = useRef<HTMLDivElement>(null)
  const truncated = useIsOverflowing(
    ref,
    // 只有三种单行形态会截断数值；phrase 是换行，测量它等于为一个永不渲染的
    // 状态付一个 observer 的代价。
    valueFormat !== "phrase" && Boolean(onValueActivate),
  )
  const interactive = truncated && Boolean(onValueActivate)

  const handleKeyDown: KeyboardEventHandler<HTMLDivElement> = (event) => {
    onKeyDown?.(event)
    if (!interactive || event.defaultPrevented) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      onValueActivate?.()
    }
  }

  return (
    <div
      {...props}
      ref={ref}
      className={cn(
        "min-w-0 max-w-full",
        "tabular-nums font-medium text-[color:var(--stat-ink,var(--harmony-font-primary))]",
        // 字号与行高必须一起留在映射里，且行高在字号之后 —— `cn()` 是 tailwind-merge，
        // 会把排在 `text-[length:…]` 之前的 `leading-*` 当作字号冲突的输家丢掉。
        statValueFormatClasses[valueFormat],
        "[&>[data-slot=stat-total]]:ml-1 [&>[data-slot=stat-unit]]:ml-1",
        interactive &&
          "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]",
        className,
      )}
      data-format={valueFormat}
      data-slot="stat-value"
      data-truncated={truncated ? "true" : undefined}
      role={interactive ? "button" : props.role}
      tabIndex={interactive ? 0 : props.tabIndex}
      aria-label={activateLabel ?? props["aria-label"]}
      onClick={interactive ? onValueActivate : onClick}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  )
}

/**
 * 单位与分母共用：数值字号的一半，无论那个字号是多少，使用数值的次要墨色。
 *
 * 用 `em` 而不是某个固定阶梯 —— 数值没有尺寸轴，所以只有相对它才能承诺折半。
 */
const suffixClasses = [
  "text-[length:calc(1em*var(--stat-suffix-scale))]",
  "font-normal",
  "leading-none",
  "text-[color:var(--stat-ink-muted,var(--harmony-font-secondary))]",
]

/**
 * 数字的计量单位 —— “kWh”、“%”、“steps”。放在 `StatValue` 内部。
 *
 * 与旁边的 `StatValue`、`StatTotal` 不同，它不加 `tabular-nums`：
 * 等宽数字解决的是一行数字原地刷新时的重排，而单位不会刷新。
 */
export function StatUnit({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(suffixClasses, className)}
      data-slot="stat-unit"
      {...props}
    />
  )
}

/**
 * 数字的总量或上限 —— “51 / 270 kcal” 里的 “/ 270”。放在 `StatValue` 内部、单位之前。
 *
 * 斜杠由调用方自己写：组件补一个斜杠对 “51 of 270” 或使用不同分隔符的语言都是错的。
 */
export function StatTotal({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn("tabular-nums", suffixClasses, className)}
      data-slot="stat-total"
      {...props}
    />
  )
}

const statAuxiliaryClasses = [
  "min-w-0 text-[length:var(--harmony-font-size-body-s)] leading-4",
  "text-[color:var(--stat-ink-muted,var(--harmony-font-secondary))]",
]

/**
 * 数字下面的一行 —— 变化、周期或限定语。与标签同阶梯，
 * 让一个 Stat 读起来是“一段小字里含一个大数字”。
 *
 * 单行、省略。caption 是限定性文案而不是数值本身：让它换行会让一行里每个 Stat
 * 都被最长的那句话撑高，而手机上也没有 hover 可以展开被截断的 caption。
 * 详情入口属于数值（见 `StatValue`），那才是读者来看的东西。
 */
export function StatCaption({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("max-w-full truncate", statAuxiliaryClasses, className)}
      data-slot="stat-caption"
      {...props}
    />
  )
}

/**
 * 文案下方由调用方拥有的可视化数据 —— 迷你折线、柱状图或任意图表原语。
 * Stat 只提供语义组合点与可用的整行宽度，不为它一无所知的图表绘制、定尺寸或加标签。
 *
 * `role="img"`：这个插槽里的图表对辅助技术而言是一张图，有了 role 调用方的
 * `aria-label` 才合法 —— 在普通 div 上同一个 label 属于 aria 禁止属性。
 * 属性后展开，因此确实需要交互的插槽仍能显式覆盖 role。
 */
export function StatChart({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("w-full min-w-0", className)}
      data-slot="stat-chart"
      role="img"
      {...props}
    />
  )
}

/**
 * `StatChart` 之后可选的来源或新鲜度说明。文案保持简短；插槽固定单行，
 * 空间不足时省略。它与 `StatCaption` 分开：后者限定的是数值本身，
 * 这样调用方与 Agent 不必从视觉顺序去猜语义。
 */
export function StatFootnote({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("w-full truncate", statAuxiliaryClasses, className)}
      data-slot="stat-footnote"
      {...props}
    />
  )
}
