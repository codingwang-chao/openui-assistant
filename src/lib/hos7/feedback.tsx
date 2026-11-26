"use client";

/**
 * 反馈与浮层：进度、空状态、半模态。
 *
 * 半模态用 portal 挂到最近的 `.hos7-app` 上，因此不会被内容区的滚动容器
 * 裁剪；挂载点不存在时（例如片段预览）退回行内渲染。
 */
import { defineComponent } from "@openuidev/react-lang";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { z } from "zod";

import { Progress as OfficialProgress } from "../../registry/hos7/ui/progress";
import { children as childrenSlot } from "./schema";
import { resolveIcon } from "./theme";

/* ------------------------------------------------------------------ 进度 */

const PROGRESS_TONE: Record<string, string> = {
  brand: "",
  success: "[&_[data-slot=progress-indicator]]:bg-success",
  warning: "[&_[data-slot=progress-indicator]]:bg-warning",
  danger: "[&_[data-slot=progress-indicator]]:bg-(--destructive)",
};

export const Progress = defineComponent({
  name: "Progress",
  description:
    "进度条。value 是当前值，max 默认 100；label 显示在左侧，右侧显示百分比。用于目标完成度、用量。",
  props: z.object({
    value: z.number(),
    max: z.number().optional(),
    label: z.string().optional(),
    tone: z.enum(["brand", "success", "warning", "danger"]).optional(),
  }),
  component: function ProgressView({ props }) {
    const max = props.max && props.max > 0 ? props.max : 100;
    const percent = Math.max(0, Math.min(100, (props.value / max) * 100));
    return (
      <div className="hos7-progress">
        <div className="hos7-progress__head">
          {props.label ? <span className="hos7-progress__label">{props.label}</span> : <span />}
          <span className="hos7-progress__value">{Math.round(percent)}%</span>
        </div>
        <OfficialProgress
          aria-label={props.label}
          className={PROGRESS_TONE[props.tone ?? "brand"]}
          max={max}
          value={props.value}
        />
      </div>
    );
  },
});

/* ------------------------------------------------------------------ 空状态 */

export const EmptyState = defineComponent({
  name: "EmptyState",
  description:
    "空状态：大图标、标题、一句说明和可选的操作。用于列表为空、没有搜索结果，或者任务已完成。",
  props: z.object({
    title: z.string(),
    description: z.string().optional(),
    icon: z.string().optional(),
    actions: z.array(z.any()).optional().describe("可选的 Button 列表。"),
  }),
  component: function EmptyStateView({ props, renderNode }) {
    const Glyph = resolveIcon(props.icon ?? "info");
    return (
      <div className="hos7-empty">
        <span className="hos7-empty__icon" aria-hidden>
          <Glyph size={26} strokeWidth={1.6} />
        </span>
        <span className="hos7-empty__title">{props.title}</span>
        {props.description ? (
          <span className="hos7-empty__desc">{props.description}</span>
        ) : null}
        {props.actions && props.actions.length > 0 ? (
          <div style={{ marginTop: 8 }}>{renderNode(props.actions)}</div>
        ) : null}
      </div>
    );
  },
});

/* ------------------------------------------------------------------ 半模态 */

export const Sheet = defineComponent({
  name: "Sheet",
  description:
    "底部半模态。默认打开，点遮罩或右上角关闭；内容超过 76% 高度时内部滚动。用于筛选、确认和补充表单，不要用它放页面的主要内容。",
  props: z.object({
    children: childrenSlot,
    title: z.string().optional(),
    description: z.string().optional(),
    open: z.boolean().optional().describe("默认 true；显式 false 时最初不显示。"),
  }),
  component: function SheetView({ props, renderNode }) {
    const hostRef = useRef<HTMLSpanElement>(null);
    const [host, setHost] = useState<HTMLElement | null>(null);
    const [open, setOpen] = useState(props.open ?? true);

    useEffect(() => {
      const app = hostRef.current?.closest(".hos7-app");
      setHost(app instanceof HTMLElement ? app : null);
    }, []);

    const anchor = (
      <span
        ref={hostRef}
        aria-hidden
        style={{ display: host ? "none" : undefined, position: "absolute" }}
      />
    );

    if (!open) return anchor;

    const sheet = (
      <div className="hos7-sheet">
        <div className="hos7-sheet__scrim" onClick={() => setOpen(false)} aria-hidden />
        <div className="hos7-sheet__panel" role="dialog" aria-modal="true">
          <div className="hos7-sheet__grabber" aria-hidden />
          {props.title || props.description ? (
            <div className="hos7-sheet__head">
              <div className="hos7-sheet__titles">
                {props.title ? <span className="hos7-sheet__title">{props.title}</span> : null}
                {props.description ? (
                  <span className="hos7-sheet__desc">{props.description}</span>
                ) : null}
              </div>
              <button
                type="button"
                className="hos7-iconbtn hos7-iconbtn--plain hos7-iconbtn--sm"
                aria-label="关闭"
                onClick={() => setOpen(false)}
              >
                <X size={18} strokeWidth={2} />
              </button>
            </div>
          ) : null}
          <div className="hos7-sheet__body">{renderNode(props.children)}</div>
        </div>
      </div>
    );

    if (host) return <>{anchor}{createPortal(sheet, host)}</>;
    return (
      <>
        {anchor}
        <div className="hos7-sheet-host hos7-sheet-host--inline">{sheet}</div>
      </>
    );
  },
});
