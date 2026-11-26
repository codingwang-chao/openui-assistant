"use client";

/**
 * 页面结构与文本组件。
 *
 * 结构层直接使用官方 HOS7 源码：`AppShell` 负责可滚动内容区，导航栏、
 * 底部标签栏、列表和卡片分别是官方 `NavigationBar` / `TabBar` / `List` /
 * `Card`。这里只保留 OpenUI 的 props 约定与鸿蒙页面的排布规则。
 *
 * AppShell 是每个回答的根：状态栏、导航栏、可滚动内容区、底部标签栏全部
 * 由它负责，模型只需要往里放内容，不必手写任何壳层。
 */
import { defineComponent, useStateField } from "@openuidev/react-lang";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { z } from "zod";

import {
  AppShell as AppShellRoot,
  AppShellContent,
  AppShellFooter,
  AppShellHeader,
} from "../../registry/hos7/ui/app-shell";
import { Badge as OfficialBadge } from "../../registry/hos7/ui/badge";
import { Button as OfficialButton } from "../../registry/hos7/ui/button";
import { Card as OfficialCard } from "../../registry/hos7/ui/card";
import {
  List,
  ListItem,
  ListItemChevron,
  ListItemContent,
  ListItemDescription,
  ListItemMedia,
  ListItemTitle,
  ListItemValue,
} from "../../registry/hos7/ui/list";
import {
  NavigationBar,
  NavigationBarEnd,
  NavigationBarStart,
  NavigationBarSubtitle,
  NavigationBarTitle,
} from "../../registry/hos7/ui/navigation-bar";
import { TabBar, TabBarLabel, TabBarTrigger } from "../../registry/hos7/ui/tab-bar";
import { FieldShell, InlineText, useFieldRules, useFieldName, useRunAction } from "./runtime";
import { align, children as childrenSlot, justify, length, node, tone as toneEnum } from "./schema";
import { resolveIcon } from "./theme";
import { Hos7IconFamily } from "./icon-family";
import { ImageSrcPolicy } from "../../registry/hos7/ui/image";

/* ------------------------------------------------------------------ 常量 */

const ALIGN: Record<string, CSSProperties["alignItems"]> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
};

const JUSTIFY: Record<string, CSSProperties["justifyContent"]> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  between: "space-between",
};

/** 4px 步长的间距，和 OpenUI 基础库的约定一致。 */
const step = (value: number | undefined) => (value === undefined ? undefined : value * 4);

const TEXT_COLOR: Record<string, string | undefined> = {
  primary: undefined,
  secondary: "secondary",
  tertiary: "tertiary",
  brand: "brand",
  danger: "danger",
  success: "success",
  warning: "warning",
};

const RADIUS: Record<string, number> = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

/* ------------------------------------------------------------------ 设备壳层 */

/**
 * 把生成出来的手机页面装进一个手机外框里。AppShell 是每条回答的根，所以
 * 壳层跟着生成内容走：聊天界面本身保持全屏，只有回答里的页面多一圈边框。
 * 外框按 iPhone 16 的比例：屏幕 360 × 780，边框 6px；聊天列更窄时等比缩小。
 * 机身边框是直角的，边框和侧键的样式在 hos7.css 的「壳层」段。
 */
export function DeviceFrame({ children }: { children: ReactNode }) {
  return (
    <div className="hos7-device">
      <span className="hos7-device__key hos7-device__key--volume-up" aria-hidden />
      <span className="hos7-device__key hos7-device__key--volume-down" aria-hidden />
      <span className="hos7-device__key hos7-device__key--power" aria-hidden />
      <div className="hos7-device__screen">
        <Hos7IconFamily>
          <ImageSrcPolicy remote="allow">{children}</ImageSrcPolicy>
        </Hos7IconFamily>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 状态栏 */

/**
 * 状态栏右侧的系统图标，照着鸿蒙官方设计指南里的系统栏画：WLAN 描边扇形、
 * 双卡蜂窝信号（小号卡标 + 五格实心柱）、描边电池壳里直接写电量数字
 * （系统默认「电池内」显示）。顺序是 WLAN → 卡 1 → 卡 2 → 电池，和系统
 * 状态栏一致。颜色继承 currentColor，深色模式自动变白。
 */
function StatusSignal({ sim }: { sim: 1 | 2 }) {
  return (
    <span className={`hos7-signal${sim === 2 ? " hos7-signal--second" : ""}`}>
      <span className="hos7-signal__sim">{sim}</span>
      <svg aria-hidden fill="currentColor" height="12.2" viewBox="0 0 16.4 12.2" width="16.4">
        <rect height="3.7" rx="1" width="2" x="0" y="8.5" />
        <rect height="4.8" rx="1" width="2" x="3.6" y="7.4" />
        <rect height="6.4" rx="1" width="2" x="7.2" y="5.8" />
        <rect height="8.7" rx="1" width="2" x="10.8" y="3.5" />
        <rect height="12.2" rx="1" width="2" x="14.4" y="0" />
      </svg>
    </span>
  );
}

function StatusWifi() {
  return (
    <svg
      aria-hidden
      fill="none"
      height="12"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.5"
      viewBox="0 0 15 12"
      width="15"
    >
      <path d="M0.8 4.2A8.2 8.2 0 0 1 14.2 4.2" />
      <path d="M3.3 7.1A4.9 4.9 0 0 1 11.7 7.1" />
      <path d="M5.5 9.4A2.5 2.5 0 0 1 9.5 9.4" />
      <circle cx="7.5" cy="10.55" fill="currentColor" r="0.95" stroke="none" />
    </svg>
  );
}

function StatusBattery() {
  return (
    <span aria-label="电量 100%" className="hos7-battery" role="img">
      <span className="hos7-battery__level">100</span>
    </span>
  );
}

/**
 * 状态栏。`band` 是浮动标题栏模式：绝对定位到屏幕顶部，不占布局高度，
 * 让 `AppShellHeader` 用 `--safe-top` 预留出同一条 38px 的带子，
 * 导航栏的蒙版就能从标题栏一直铺到屏幕顶部。
 */
function StatusBar({ time, band }: { time?: string; band?: boolean }) {
  return (
    <div className={band ? "hos7-statusbar hos7-statusbar--band" : "hos7-statusbar"}>
      <span className="hos7-statusbar__time">{time ?? "08:08"}</span>
      <span className="hos7-statusbar__icons" aria-hidden>
        <StatusWifi />
        <StatusSignal sim={1} />
        <StatusSignal sim={2} />
        <StatusBattery />
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ AppShell */
const tabSchema = z.union([
  z.string(),
  z.object({ label: z.string(), icon: z.string().optional() }),
]);

type TabItem = string | { label?: string; icon?: string };

const DEFAULT_TAB_ICONS: LucideIcon[] = [
  resolveIcon("home"),
  resolveIcon("compass"),
  resolveIcon("heart"),
  resolveIcon("user"),
];

function normalizeTab(tab: TabItem, index: number) {
  if (typeof tab === "string") {
    return { label: tab, Icon: DEFAULT_TAB_ICONS[index % DEFAULT_TAB_ICONS.length] };
  }
  return {
    label: String(tab.label ?? ""),
    Icon: resolveIcon(tab.icon) ?? DEFAULT_TAB_ICONS[index % DEFAULT_TAB_ICONS.length],
  };
}

export const AppShell = defineComponent({
  name: "AppShell",
  description:
    "一个完整的鸿蒙手机页面：状态栏、可选的顶部导航（返回、标题、操作）和底部标签栏由组件负责，children 放进 16px 页边距的可滚动内容区。每条回答都以它作为根。",
  props: z.object({
    children: childrenSlot,
    title: z.string().optional().describe("页面标题；省略时是沉浸式页面，不画导航栏。"),
    subtitle: z.string().optional().describe("标题下的一句补充说明。"),
    back: z.boolean().optional().describe("显示返回箭头，用于二级页面。"),
    actions: z.array(node).optional().describe("导航栏右侧的操作，通常是 IconButton。"),
    tabs: z.array(tabSchema).optional().describe("2 到 5 个底部标签；字符串或 {label, icon}。"),
    activeTab: z.string().optional().describe("当前选中的标签文字。"),
    time: z.string().optional().describe("状态栏时间，默认 08:08。"),
  }),
  component: function AppShellView({ props, renderNode }) {
    const tabs = (props.tabs ?? []) as TabItem[];
    const firstTab = tabs[0];
    const fallback =
      typeof firstTab === "string" ? firstTab : ((firstTab?.label as string | undefined) ?? "");
    const [active, setActive] = useState<string | undefined>(
      (props.activeTab as string | undefined) ?? fallback,
    );
    // 有标题才走浮动标题栏：状态栏交给 header 的 safe-top 带；沉浸式页面
    // （没有标题）仍然让状态栏占一行布局高度，内容从它下面开始。
    const floating = Boolean(props.title);

    return (
      <DeviceFrame>
        <AppShellRoot
          className="hos7-app"
          safeArea={false}
          style={
            {
              // 统一用浮动标题栏（官方 FloatingTitleBar 的形态）：把 38px 的
              // 状态栏带交给 AppShellHeader 的 padding-top 预留，标题栏才能
              // 浮在内容上、蒙版从标题栏一直铺到屏幕顶部。
              "--safe-top": floating ? "38px" : "0px",
              "--tab-bar-safe-area": "20px",
            } as CSSProperties
          }
        >
          <StatusBar band={floating} time={props.time as string | undefined} />

          {floating ? (
            <AppShellHeader>
              {/* 不传 variant 时本地快照是贴定形态（没有蒙版），
                  这里显式用 floating，行为对齐官方 FloatingTitleBar。 */}
              <NavigationBar variant="floating">
                {props.back ? (
                  <NavigationBarStart>
                    {/* 官方规范：顶部栏动作是 40×40 的玻璃灰盘 + 中性色图标，
                        用 ghost 会丢掉底盘。 */}
                    <OfficialButton
                      aria-label="返回"
                      material="ultra-thin"
                      size="icon-lg"
                      tone="neutral"
                      variant="secondary"
                      onClick={() => undefined}
                    >
                      <ChevronLeft size={24} strokeWidth={2} />
                    </OfficialButton>
                  </NavigationBarStart>
                ) : null}
                <NavigationBarTitle
                  // 官方档位：20/35，带副标题时降为 18/27。本地快照还是旧的
                  // 26/20，这里只覆盖字号，行高由 size 给出的档位负责。
                  className={
                    props.subtitle
                      ? "text-[length:var(--text-xl)]"
                      : "text-[length:var(--text-2xl)]"
                  }
                  size={props.subtitle ? "sm" : "default"}
                >
                  {props.title}
                </NavigationBarTitle>
                {props.subtitle ? (
                  <NavigationBarSubtitle>{props.subtitle}</NavigationBarSubtitle>
                ) : null}
                {/* 空槽会留出一个 0 宽但带 gap 的占位，标题的居中基准会偏，
                    没有动作时干脆不渲染。 */}
                {Array.isArray(props.actions) && props.actions.length > 0 ? (
                  <NavigationBarEnd>{renderNode(props.actions)}</NavigationBarEnd>
                ) : null}
              </NavigationBar>
            </AppShellHeader>
          ) : null}

          <AppShellContent className="hos7-content">
            <div className="hos7-page">{renderNode(props.children)}</div>
          </AppShellContent>

          {tabs.length > 0 ? (
            <AppShellFooter>
              <TabBar
                aria-label="主导航"
                labelVisibility="always"
                projection="bottom"
                value={active}
                onValueChange={setActive}
              >
                {tabs.map((tab, index) => {
                  const { label, Icon } = normalizeTab(tab, index);
                  return (
                    <TabBarTrigger key={`${label}-${index}`} value={label}>
                      <Icon size={24} strokeWidth={2} />
                      <TabBarLabel>{label}</TabBarLabel>
                    </TabBarTrigger>
                  );
                })}
              </TabBar>
            </AppShellFooter>
          ) : null}
          <div
            className={`hos7-home${tabs.length > 0 ? " hos7-home--overlay" : ""}`}
            aria-hidden
          />
        </AppShellRoot>
      </DeviceFrame>
    );
  },
});

/* ------------------------------------------------------------------ 分区与列表 */

export const Section = defineComponent({
  name: "Section",
  description:
    "带标题的页面分区：标题行可带右侧动作文字，下面按 8px 间距堆叠内容。页面用 2 到 4 个 Section 组织，不要把所有东西塞进一张卡。",
  props: z.object({
    children: childrenSlot,
    title: z.string().optional().describe("分区标题，例如 \"今日推荐\"。"),
    action: z.string().optional().describe("标题右侧的文字动作，例如 \"全部\"。"),
    description: z.string().optional().describe("标题下的一句说明。"),
  }),
  component: ({ props, renderNode }) => (
    <section className="hos7-section">
      {props.title || props.action ? (
        <div className="hos7-section__head">
          <span className="hos7-section__title">{props.title}</span>
          {props.action ? (
            <span className="hos7-section__action">
              {props.action}
              <ChevronRight size={14} strokeWidth={2.2} />
            </span>
          ) : null}
        </div>
      ) : null}
      {props.description ? <div className="hos7-section__desc">{props.description}</div> : null}
      <div className="hos7-section__body">{renderNode(props.children)}</div>
    </section>
  ),
});

export const ListGroup = defineComponent({
  name: "ListGroup",
  description:
    "把若干 ListRow、Switch、Stepper 或 Checkbox 收进一张 20px 圆角的列表卡，行间自带细分割线。可选的分组标题在卡片上方、说明在下方。",
  props: z.object({
    children: childrenSlot,
    title: z.string().optional().describe("分组标题，例如 \"通知\"。"),
    footer: z.string().optional().describe("分组下方的一句说明。"),
  }),
  component: ({ props, renderNode }) => (
    <div className="hos7-group">
      {props.title ? <div className="hos7-group__title">{props.title}</div> : null}
      <OfficialCard className="hos7-group__card">
        <List>{renderNode(props.children)}</List>
      </OfficialCard>
      {props.footer ? <div className="hos7-group__footer">{props.footer}</div> : null}
    </div>
  ),
});

const rowTone = z.enum(["default", "danger"]);

export const ListRow = defineComponent({
  name: "ListRow",
  description:
    "列表中的一行：可选图标块、标题、说明、右侧值和箭头。带 action 时整行可点，否则只是展示。设置页、菜单和设置分组都改用它，不要手写行布局。",
  props: z.object({
    title: z.string(),
    description: z.string().optional(),
    icon: z.string().optional().describe("行首图标名，例如 \"bell\"。"),
    value: z.string().optional().describe("右侧的短值，例如 \"已开启\"。"),
    chevron: z.boolean().optional().describe("显示右箭头；有 action 时默认显示。"),
    action: z.any().optional().describe("点击动作，例如 @ToAssistant(\"打开设置\")。"),
    tone: rowTone.optional().describe("danger 用于删除等破坏性条目。"),
  }),
  component: function ListRowView({ props }) {
    const run = useRunAction();
    const interactive = Boolean(props.action);
    const showChevron = props.chevron ?? interactive;
    const danger = props.tone === "danger";
    const Glyph = props.icon ? resolveIcon(props.icon) : null;

    return (
      <ListItem
        onClick={interactive ? () => run(props.title, props.action, true) : undefined}
        data-tone={danger ? "danger" : undefined}
      >
        {Glyph ? (
          <ListItemMedia className={danger ? "text-destructive" : "text-(--harmony-icon-primary)"}>
            <Glyph size={20} strokeWidth={1.9} />
          </ListItemMedia>
        ) : null}
        <ListItemContent>
          <ListItemTitle className={danger ? "text-destructive" : undefined}>
            {props.title}
          </ListItemTitle>
          {props.description ? (
            <ListItemDescription>{props.description}</ListItemDescription>
          ) : null}
        </ListItemContent>
        {props.value ? <ListItemValue>{props.value}</ListItemValue> : null}
        {showChevron ? <ListItemChevron /> : null}
      </ListItem>
    );
  },
});

/* ------------------------------------------------------------------ 布局 */

export const Col = defineComponent({
  name: "Col",
  description: "垂直堆叠；gap 以 4px 为单位（默认 8px）。",
  props: z.object({
    children: childrenSlot,
    gap: z.number().optional(),
    align: align.optional(),
  }),
  component: ({ props, renderNode }) => (
    <div
      className="hos7-stack"
      style={{ gap: step(props.gap) ?? 8, alignItems: ALIGN[props.align ?? "stretch"] }}
    >
      {renderNode(props.children)}
    </div>
  ),
});

export const Row = defineComponent({
  name: "Row",
  description:
    "水平排列，交叉轴默认居中。两端对齐可写 Row(items, 2, \"between\") 或把 justify 设为 \"between\"；wrap 允许换行。",
  props: z.object({
    children: childrenSlot,
    gap: z.number().optional(),
    align: z.enum(["start", "center", "end", "stretch", "between"]).optional(),
    justify: justify.optional(),
    wrap: z.boolean().optional(),
  }),
  component: ({ props, renderNode }) => {
    // 模型常把“两端对齐”直接写进第三个参数（align）；这里兼容它，
    // 把 between 当作主轴分布处理，避免整条语句被校验拒绝。
    const spaced = props.align === "between";
    return (
      <div
        className={`hos7-row${props.wrap ? " hos7-row--wrap" : ""}`}
        style={{
          gap: step(props.gap) ?? 8,
          alignItems: ALIGN[spaced ? "center" : (props.align ?? "center")],
          justifyContent: JUSTIFY[spaced ? "between" : (props.justify ?? "start")],
        }}
      >
        {renderNode(props.children)}
      </div>
    );
  },
});

export const Box = defineComponent({
  name: "Box",
  description:
    "可自定义的弹性容器：方向、间距、内边距、背景、圆角、边框、尺寸。用于需要单独底色的信息块，不要用来代替 Card。",
  props: z.object({
    children: z.array(node).optional(),
    direction: z.enum(["row", "col"]).optional(),
    gap: z.number().optional(),
    padding: z.number().optional(),
    background: z.string().optional().describe("语义色或 CSS 颜色。"),
    radius: z.union([z.enum(["sm", "md", "lg", "xl", "full"]), z.number()]).optional(),
    border: z.boolean().optional(),
    width: length.optional(),
    height: length.optional(),
    flex: z.number().optional(),
    align: align.optional(),
    justify: justify.optional(),
    wrap: z.boolean().optional(),
  }),
  component: function BoxView({ props, renderNode }) {
    const radius =
      typeof props.radius === "number"
        ? props.radius
        : props.radius
          ? RADIUS[props.radius] ?? 8
          : undefined;
    return (
      <div
        style={{
          display: "flex",
          flexDirection: props.direction === "row" ? "row" : "column",
          gap: step(props.gap),
          padding: step(props.padding),
          background: props.background,
          borderRadius: radius,
          border: props.border ? "1px solid var(--border)" : undefined,
          width: props.width,
          height: props.height,
          flex: props.flex,
          alignItems: ALIGN[props.align ?? "stretch"],
          justifyContent: JUSTIFY[props.justify ?? "start"],
          flexWrap: props.wrap ? "wrap" : undefined,
          minWidth: 0,
        }}
      >
        {renderNode(props.children)}
      </div>
    );
  },
});

export const Grid = defineComponent({
  name: "Grid",
  description:
    "等宽网格，columns 默认 2；设置 minChildWidth（px）后窄屏会自动减少列数。适合 2×2 的快捷入口或并排卡片。",
  props: z.object({
    children: childrenSlot,
    columns: z.number().optional(),
    minChildWidth: z.number().optional(),
    gap: z.number().optional(),
  }),
  component: ({ props, renderNode }) => (
    <div
      className="hos7-grid"
      style={{
        gap: step(props.gap) ?? 8,
        gridTemplateColumns: props.minChildWidth
          ? `repeat(auto-fill, minmax(${props.minChildWidth}px, 1fr))`
          : `repeat(${props.columns ?? 2}, minmax(0, 1fr))`,
      }}
    >
      {renderNode(props.children)}
    </div>
  ),
});

export const Carousel = defineComponent({
  name: "Carousel",
  description:
    "可横向滚动并对齐吸附的一行，每项宽 itemWidth px（默认 240）。用于推荐卡片、专辑、横向选项。",
  props: z.object({
    children: childrenSlot,
    itemWidth: z.number().optional(),
    gap: z.number().optional(),
  }),
  component: function CarouselView({ props, renderNode }) {
    const items = Array.isArray(props.children) ? props.children : [props.children];
    return (
      <div className="hos7-carousel" style={{ gap: step(props.gap) ?? 12 }}>
        {items.map((item, index) => (
          <div key={index} style={{ width: props.itemWidth ?? 240, minWidth: 0 }}>
            {renderNode(item)}
          </div>
        ))}
      </div>
    );
  },
});

/** 判断 Card 的直接子节点里是否有列表，用于自动去掉内边距。 */
function hasListChild(children: unknown): boolean {
  if (!Array.isArray(children)) return false;
  return children.some((child) => {
    if (!child || typeof child !== "object") return false;
    const node = child as { type?: unknown; typeName?: unknown };
    return node.type === "element" && (node.typeName === "ListGroup" || node.typeName === "List");
  });
}

export const Card = defineComponent({
  name: "Card",
  description:
    "20px 圆角的白色内容卡，默认 16px 内边距；直接放 ListGroup 时自动贴边，等同于 padding 0。plain 是标准卡，tinted 用浅填充做次级信息，outline 只留描边；需要手动贴边时显式传 padding 0。",
  props: z.object({
    children: childrenSlot,
    variant: z.enum(["plain", "tinted", "outline"]).optional(),
    gap: z.number().optional(),
    padding: z.number().optional(),
  }),
  component: ({ props, renderNode }) => {
    // 列表自带行内边距，外层 Card 不再重复留白。
    const flush = props.padding == null && hasListChild(props.children);
    return (
      <OfficialCard
        className={`hos7-card${
          props.variant === "tinted"
            ? " hos7-card--tinted"
            : props.variant === "outline"
              ? " hos7-card--outline"
              : ""
        }`}
        style={{
          gap: step(props.gap) ?? 8,
          padding: step(props.padding) ?? (flush ? 0 : 16),
        }}
      >
        {renderNode(props.children)}
      </OfficialCard>
    );
  },
});

export const Divider = defineComponent({
  name: "Divider",
  description: "横向细分割线。",
  props: z.object({}),
  component: () => <div className="hos7-divider" role="separator" />,
});

export const Spacer = defineComponent({
  name: "Spacer",
  description: "占满 Row 中剩余空间的弹性空白。",
  props: z.object({}),
  component: () => <span className="hos7-spacer" aria-hidden />,
});

/* ------------------------------------------------------------------ 文本 */

export const Title = defineComponent({
  name: "Title",
  description:
    "标题。md 用于卡片标题，lg 用于页面主标题，xl / 2xl 只用于一个页面里最重要的数字或短语。页面里只放一个 lg 以上的标题。",
  props: z.object({
    text: z.string(),
    size: z.enum(["sm", "md", "lg", "xl", "2xl", "3xl"]).optional(),
    color: z.string().optional(),
  }),
  component: function TitleView({ props }) {
    const color = props.color ? TEXT_COLOR[props.color] : undefined;
    return (
      <div
        className={`hos7-title hos7-title--${props.size ?? "md"}${
          color ? ` hos7-text--${color}` : ""
        }`}
      >
        <InlineText text={props.text} />
      </div>
    );
  },
});

export const Text = defineComponent({
  name: "Text",
  description:
    "正文段落；text 可以是字符串（支持 **粗体** 和 `代码`），也可以是由字符串和行内组件混合组成的列表，例如 [Icon(\"clock\", \"sm\"), \" 25 分钟\"]。",
  props: z.object({
    text: z.union([z.string(), childrenSlot]),
    size: z.enum(["xs", "sm", "md", "lg"]).optional(),
    color: z.string().optional(),
    weight: z.enum(["normal", "medium", "semibold"]).optional(),
    italic: z.boolean().optional(),
    lineThrough: z.boolean().optional(),
    maxLines: z.number().optional(),
  }),
  component: function TextView({ props, renderNode }) {
    const color = props.color ? TEXT_COLOR[props.color] : undefined;
    const className = `hos7-text hos7-text--${props.size ?? "md"}${
      color ? ` hos7-text--${color}` : ""
    }${props.weight ? ` hos7-text--${props.weight}` : ""}${
      props.italic ? " hos7-text--italic" : ""
    }${props.lineThrough ? " hos7-text--through" : ""}${
      props.maxLines ? " hos7-text--clamp" : ""
    }`;
    const style: CSSProperties | undefined = props.maxLines
      ? { WebkitLineClamp: props.maxLines }
      : undefined;

    if (Array.isArray(props.text)) {
      return (
        <div className={className} style={style}>
          {renderNode(props.text)}
        </div>
      );
    }
    return (
      <p className={className} style={style}>
        <InlineText text={String(props.text)} />
      </p>
    );
  },
});

export const Caption = defineComponent({
  name: "Caption",
  description: "小型次要文字，用于时间、来源、辅助说明。",
  props: z.object({ text: z.string(), color: z.string().optional() }),
  component: function CaptionView({ props }) {
    const color = props.color ? TEXT_COLOR[props.color] : undefined;
    return (
      <span className={`hos7-caption${color ? ` hos7-text--${color}` : ""}`}>
        <InlineText text={props.text} />
      </span>
    );
  },
});

export const Label = defineComponent({
  name: "Label",
  description: "字段或小分组的标签文字。",
  props: z.object({ text: z.string() }),
  component: ({ props }) => <span className="hos7-label">{props.text}</span>,
});

export const Badge = defineComponent({
  name: "Badge",
  description:
    "胶囊标签，用于状态、分类和快速事实。tone 决定语义色；icon 是可选的图标名，显示在文字前。",
  props: z.object({
    text: z.string(),
    tone: toneEnum.optional(),
    icon: z.string().optional(),
  }),
  component: function BadgeView({ props }) {
    const Glyph = props.icon ? resolveIcon(props.icon) : null;
    const tone = props.tone ?? "neutral";
    const variant = tone === "danger" ? "destructive" : "secondary";
    const extra =
      tone === "brand"
        ? "bg-primary text-primary-foreground"
        : tone === "success"
          ? "bg-success text-white"
          : tone === "warning"
            ? "bg-warning text-white"
            : tone === "danger"
              ? "text-destructive"
              : "";
    return (
      <OfficialBadge className={extra} variant={variant}>
        {Glyph ? <Glyph size={12} strokeWidth={2.2} aria-hidden /> : null}
        {props.text}
      </OfficialBadge>
    );
  },
});

export const Stat = defineComponent({
  name: "Stat",
  description:
    "一个指标：大号数值、说明标签和可选的同比变化。三个并排时用 Grid(…, 3)。",
  props: z.object({
    label: z.string(),
    value: z.string(),
    delta: z.string().optional(),
    trend: z.enum(["up", "down", "neutral"]).optional(),
  }),
  component: ({ props }) => (
    <div className="hos7-stat">
      <span className="hos7-stat__value">{props.value}</span>
      <span className="hos7-stat__label">{props.label}</span>
      {props.delta ? (
        <span
          className={`hos7-stat__delta${
            props.trend === "up" ? " hos7-stat__delta--up" : ""
          }${props.trend === "down" ? " hos7-stat__delta--down" : ""}`}
        >
          {props.delta}
        </span>
      ) : null}
    </div>
  ),
});

/* ------------------------------------------------------------------ 内联字段外壳（供控件复用） */

export { FieldShell, useFieldName, useFieldRules, useStateField };
