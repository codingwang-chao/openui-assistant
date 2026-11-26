"use client";

/**
 * 媒体与数据组件：图片、头像、图标和图表。
 *
 * 图片只在模型拿到真实 URL 时出现；没有 URL 时用 Icon 或 Badge 表达主题。
 * 图表是纯 CSS / SVG 实现，不依赖额外图表库，颜色取 --chart-*。
 */
import { defineComponent } from "@openuidev/react-lang";
import { ImageOff } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import {
  Avatar as OfficialAvatar,
  AvatarFallback,
  AvatarRemoteImage,
  type RemoteAvatarImageProps,
} from "../../registry/hos7/ui/avatar";
import { color as colorSchema } from "./schema";
import { numberFormat, resolveIcon } from "./theme";

const RADIUS: Record<string, number | undefined> = {
  none: 0,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

const ICON_SIZE = { sm: 14, md: 18, lg: 24, xl: 32 } as const;

/* ------------------------------------------------------------------ 图片 */

export const Image = defineComponent({
  name: "Image",
  description:
    "图片。src 必须是本次对话或工具提供的真实 URL；alt 是一句中文描述。aspectRatio 默认 1.5（3:2），radius 默认 12。",
  props: z.object({
    src: z.string(),
    alt: z.string().describe("中文替代文本，读屏使用。"),
    aspectRatio: z.number().optional().describe("宽 / 高，默认 1.5。"),
    radius: z.enum(["none", "sm", "md", "lg", "xl", "full"]).optional(),
    fit: z.enum(["cover", "contain"]).optional(),
  }),
  component: function ImageView({ props }) {
    const [failed, setFailed] = useState(false);
    return (
      <div
        className="hos7-image"
        style={{
          aspectRatio: String(props.aspectRatio ?? 1.5),
          borderRadius: RADIUS[props.radius ?? "md"],
        }}
      >
        {failed ? (
          <div className="hos7-image__fallback" role="img" aria-label={props.alt}>
            <ImageOff size={22} strokeWidth={1.6} />
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={props.src}
            alt={props.alt}
            loading="lazy"
            style={{ objectFit: props.fit === "contain" ? "contain" : "cover" }}
            onError={() => setFailed(true)}
          />
        )}
      </div>
    );
  },
});

/* ------------------------------------------------------------------ 头像 */

export const Avatar = defineComponent({
  name: "Avatar",
  description:
    "圆形头像。src 是真实图片 URL；没有图片时用 name 的首字显示。size 默认 md。",
  props: z.object({
    name: z.string().optional(),
    src: z.string().optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
  }),
  component: function AvatarView({ props }) {
    const label = (props.name ?? "?").trim();
    const initial = label.slice(0, 1).toUpperCase();
    return (
      <OfficialAvatar
        aria-label={props.name}
        size={props.size === "sm" ? "sm" : props.size === "lg" ? "lg" : "default"}
      >
        {props.src ? (
          <AvatarRemoteImage
            alt={props.name ?? ""}
            src={props.src as RemoteAvatarImageProps["src"]}
          />
        ) : null}
        <AvatarFallback name={props.name}>{initial}</AvatarFallback>
      </OfficialAvatar>
    );
  },
});

/* ------------------------------------------------------------------ 图标 */

const ICON_TONE: Record<string, string> = {
  neutral: "",
  secondary: " hos7-icon--secondary",
  tertiary: " hos7-icon--tertiary",
  brand: " hos7-icon--brand",
  danger: " hos7-icon--danger",
  success: " hos7-icon--success",
  warning: " hos7-icon--warning",
};

export const Icon = defineComponent({
  name: "Icon",
  description:
    "线性图标。name 是图标名（如 \"clock\"、\"map-pin\"），size 为 sm / md / lg / xl。没有图片 URL 时用它表达主题；也可以放进 Text 的行内列表。",
  props: z.object({
    name: z.string(),
    size: z.enum(["sm", "md", "lg", "xl"]).optional(),
    color: colorSchema.optional(),
  }),
  component: function IconView({ props }) {
    const Glyph = resolveIcon(props.name);
    return (
      <span
        className={`hos7-icon${ICON_TONE[props.color ?? "neutral"] ?? ""}`}
        aria-hidden
        title={props.name}
      >
        <Glyph size={ICON_SIZE[props.size ?? "md"]} strokeWidth={1.9} />
      </span>
    );
  },
});

/* ------------------------------------------------------------------ 图表 */

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

type Row = Record<string, string | number>;

function numericKeys(rows: Row[], exclude?: string) {
  const keys = new Set<string>();
  for (const row of rows) {
    for (const [key, value] of Object.entries(row)) {
      if (key !== exclude && typeof value === "number") keys.add(key);
    }
  }
  return [...keys];
}

function xKeyOf(rows: Row[], preferred?: string) {
  if (preferred) return preferred;
  const first = rows[0];
  if (!first) return "name";
  const textKey = Object.entries(first).find(([, value]) => typeof value === "string");
  return textKey?.[0] ?? "name";
}

function labelOf(row: Row, key: string, index: number) {
  const value = row[key];
  return value === undefined || value === null ? String(index + 1) : String(value);
}

function valueOf(row: Row, key: string) {
  const value = row[key];
  if (typeof value === "number") return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatValue(value: number, format?: "number" | "percent" | "currency") {
  if (format === "percent") return `${numberFormat.format(value)}%`;
  if (format === "currency") return `¥${numberFormat.format(value)}`;
  return numberFormat.format(value);
}

function totalOf(row: Row, series: string[]) {
  return series.reduce((sum, key) => sum + valueOf(row, key), 0);
}

function BarChart({
  rows,
  xKey,
  series,
  stacked,
  format,
}: {
  rows: Row[];
  xKey: string;
  series: string[];
  stacked?: boolean;
  format?: "number" | "percent" | "currency";
}) {
  const totals = rows.map((row) => (stacked ? totalOf(row, series) : 0));
  const max = Math.max(
    1,
    ...rows.map((row) =>
      stacked ? totalOf(row, series) : Math.max(...series.map((key) => valueOf(row, key))),
    ),
  );

  return (
    <div className="hos7-bars" style={{ minHeight: 150 }}>
      {rows.map((row, index) => (
        <div className="hos7-bars__col" key={index}>
          <div className="hos7-bars__track" style={{ height: 112, gap: stacked ? 0 : 3 }}>
            {stacked ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column-reverse",
                  width: "100%",
                  maxWidth: 26,
                  height: `${Math.max(2, (totals[index] / max) * 100)}%`,
                }}
              >
                {series.map((key, seriesIndex) => (
                  <div
                    key={key}
                    title={`${key}: ${formatValue(valueOf(row, key), format)}`}
                    style={{
                      height: `${(valueOf(row, key) / Math.max(1, totals[index])) * 100}%`,
                      background: CHART_COLORS[seriesIndex % CHART_COLORS.length],
                      borderRadius: seriesIndex === series.length - 1 ? "6px 6px 2px 2px" : 0,
                    }}
                  />
                ))}
              </div>
            ) : (
              series.map((key, seriesIndex) => (
                <div
                  key={key}
                  className="hos7-bars__bar"
                  title={`${key}: ${formatValue(valueOf(row, key), format)}`}
                  style={{
                    height: `${Math.max(2, (valueOf(row, key) / max) * 100)}%`,
                    background: CHART_COLORS[seriesIndex % CHART_COLORS.length],
                    width: series.length > 1 ? "34%" : "min(26px, 100%)",
                  }}
                />
              ))
            )}
          </div>
          <span className="hos7-bars__label">{labelOf(row, xKey, index)}</span>
        </div>
      ))}
    </div>
  );
}

function LineChart({
  rows,
  xKey,
  series,
  stacked,
  format,
  area,
}: {
  rows: Row[];
  xKey: string;
  series: string[];
  stacked?: boolean;
  format?: "number" | "percent" | "currency";
  area?: boolean;
}) {
  const width = 320;
  const height = 140;
  const padding = 6;
  const max = Math.max(
    1,
    ...rows.map((row) =>
      stacked
        ? totalOf(row, series)
        : Math.max(...series.map((key) => valueOf(row, key))),
    ),
  );
  const stepX = rows.length > 1 ? (width - padding * 2) / (rows.length - 1) : 0;

  return (
    <div className="hos7-linechart" style={{ minHeight: 170 }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={series.join("、")}
      >
        {series.map((key, seriesIndex) => {
          const points = rows.map((row, index) => {
            const y =
              stacked && seriesIndex > 0
                ? series.slice(0, seriesIndex + 1).reduce((sum, k) => sum + valueOf(row, k), 0)
                : valueOf(row, key);
            const x = padding + index * stepX;
            const py = height - padding - (y / max) * (height - padding * 2);
            return [x, py] as const;
          });
          const line = points.map(([x, y]) => `${x},${y}`).join(" ");
          const color = CHART_COLORS[seriesIndex % CHART_COLORS.length];
          return (
            <g key={key}>
              {area ? (
                <polygon
                  points={`${padding},${height - padding} ${line} ${width - padding},${height - padding}`}
                  fill={color}
                  opacity={0.14}
                />
              ) : null}
              <polyline
                points={line}
                fill="none"
                stroke={color}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              {points.map(([x, y], index) => (
                <circle
                  key={index}
                  cx={x}
                  cy={y}
                  r={2.6}
                  fill="var(--card)"
                  stroke={color}
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                >
                  <title>{`${labelOf(rows[index], xKey, index)} · ${key}: ${formatValue(
                    valueOf(rows[index], key),
                    format,
                  )}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>
      <div className="hos7-bars">
        {rows.map((row, index) => (
          <div className="hos7-bars__col" key={index}>
            <span className="hos7-bars__label">{labelOf(row, xKey, index)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PieChart({
  rows,
  xKey,
  series,
  donut,
  format,
}: {
  rows: Row[];
  xKey: string;
  series: string[];
  donut?: boolean;
  format?: "number" | "percent" | "currency";
}) {
  const key = series[0];
  const values = rows.map((row) => Math.max(0, valueOf(row, key)));
  const total = values.reduce((sum, value) => sum + value, 0) || 1;
  const edges = values.reduce<number[]>(
    (acc, value) => [...acc, acc[acc.length - 1] + value],
    [0],
  );
  const stops = values.map(
    (_, index) =>
      `${CHART_COLORS[index % CHART_COLORS.length]} ${(edges[index] / total) * 360}deg ${
        (edges[index + 1] / total) * 360
      }deg`,
  );

  return (
    <div className="hos7-pie">
      <div
        className="hos7-pie__disc"
        style={{
          background: `conic-gradient(${stops.join(", ")})`,
          WebkitMaskImage: donut
            ? "radial-gradient(circle, transparent 0 44%, #000 45%)"
            : undefined,
          maskImage: donut ? "radial-gradient(circle, transparent 0 44%, #000 45%)" : undefined,
        }}
        role="img"
        aria-label={rows
          .map((row, index) => `${labelOf(row, xKey, index)} ${formatValue(values[index], format)}`)
          .join("，")}
      />
      <div className="hos7-legend">
        {rows.map((row, index) => (
          <span className="hos7-legend__item" key={index}>
            <span
              className="hos7-legend__dot"
              style={{ background: CHART_COLORS[index % CHART_COLORS.length] }}
            />
            {labelOf(row, xKey, index)}
            <span style={{ color: "var(--muted-foreground)" }}>
              {formatValue(values[index], format)}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function ScatterChart({
  rows,
  series,
  format,
}: {
  rows: Row[];
  series: string[];
  format?: "number" | "percent" | "currency";
}) {
  const xKey = series[0];
  const yKey = series[1] ?? series[0];
  const points = rows.map((row) => ({ x: valueOf(row, xKey), y: valueOf(row, yKey) }));
  const maxX = Math.max(1, ...points.map((point) => point.x));
  const maxY = Math.max(1, ...points.map((point) => point.y));
  const width = 320;
  const height = 140;
  const padding = 8;

  return (
    <div className="hos7-linechart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`${xKey} / ${yKey}`}
      >
        {points.map((point, index) => (
          <circle
            key={index}
            cx={padding + (point.x / maxX) * (width - padding * 2)}
            cy={height - padding - (point.y / maxY) * (height - padding * 2)}
            r={3.4}
            fill="var(--chart-1)"
            opacity={0.85}
          >
            <title>{`${xKey}: ${formatValue(point.x, format)} · ${yKey}: ${formatValue(
              point.y,
              format,
            )}`}</title>
          </circle>
        ))}
      </svg>
      <div className="hos7-legend">
        <span className="hos7-legend__item">
          横轴 {xKey} · 纵轴 {yKey}
        </span>
      </div>
    </div>
  );
}

export const Chart = defineComponent({
  name: "Chart",
  description:
    "小型图表：bar / line / area / pie / donut / scatter。data 是行对象数组，x 指定横轴字段，series 指定数值字段（默认全部数值字段）。stacked 让柱形堆叠；format 为 percent 时加 %，currency 时加 ¥。",
  props: z.object({
    type: z.enum(["bar", "line", "area", "pie", "donut", "scatter"]),
    data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
    x: z.string().optional().describe("横轴字段名。"),
    series: z.array(z.string()).optional().describe("要画的数值字段名。"),
    format: z.enum(["number", "percent", "currency"]).optional(),
    stacked: z.boolean().optional(),
    height: z.number().optional().describe("图表高度 px，默认 160。"),
  }),
  component: function ChartView({ props }) {
    const rows = (props.data ?? []) as Row[];
    if (rows.length === 0) return null;
    const xKey = xKeyOf(rows, props.x);
    const series =
      props.series && props.series.length > 0 ? props.series : numericKeys(rows, xKey);
    if (series.length === 0) return null;

    return (
      <div className="hos7-chart" style={{ minHeight: props.height }}>
        {props.type === "bar" ? (
          <BarChart
            rows={rows}
            xKey={xKey}
            series={series}
            stacked={props.stacked}
            format={props.format}
          />
        ) : null}
        {props.type === "line" || props.type === "area" ? (
          <LineChart
            rows={rows}
            xKey={xKey}
            series={series}
            stacked={props.stacked}
            format={props.format}
            area={props.type === "area"}
          />
        ) : null}
        {props.type === "pie" || props.type === "donut" ? (
          <PieChart
            rows={rows}
            xKey={xKey}
            series={series}
            donut={props.type === "donut"}
            format={props.format}
          />
        ) : null}
        {props.type === "scatter" ? (
          <ScatterChart rows={rows} series={series} format={props.format} />
        ) : null}
        {series.length > 1 && props.type !== "pie" && props.type !== "donut" && props.type !== "scatter" ? (
          <div className="hos7-legend">
            {series.map((key, index) => (
              <span className="hos7-legend__item" key={key}>
                <span
                  className="hos7-legend__dot"
                  style={{ background: CHART_COLORS[index % CHART_COLORS.length] }}
                />
                {key}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    );
  },
});
