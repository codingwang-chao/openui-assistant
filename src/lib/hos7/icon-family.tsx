"use client";

/**
 * 把官方 HOS7 组件里的 HM Symbol 图标接到 lucide 上。
 *
 * 官方组件（导航栏返回箭头、列表箭头、日期选择器、关闭按钮等）内部统一用
 * `<Icon name="chevron_left" />` 绘制图标，默认字体是未随包分发的 `HM_Symbol`。
 * `IconFamilyProvider` 是官方留出的替换点：这里用同一个名字表渲染 lucide，
 * 于是页面里所有图标保持同一套线性风格，也不会出现空白方块。
 */
import type { ReactNode } from "react";

import { IconFamilyProvider, type IconFamily } from "../../registry/hos7/lib/icon-family";
import { resolveIcon } from "./theme";

/** 名字表里没有的 HM Symbol 名称统一退回这个图标，避免渲染成空白。 */
const family: IconFamily = {
  id: "lucide",
  render({ name, filled, size, label, className, style, dataSlot }) {
    const Glyph = resolveIcon(filled ? `${name}-fill` : name);
    const px = typeof size === "number" ? size : 24;
    return (
      <span
        aria-hidden={label === undefined ? true : undefined}
        aria-label={label}
        className={className}
        data-slot={dataSlot ?? "icon"}
        role={label === undefined ? undefined : "img"}
        style={{ display: "inline-flex", flexShrink: 0, alignItems: "center", ...style }}
      >
        <Glyph aria-hidden size={px} strokeWidth={2} />
      </span>
    );
  },
};

export function Hos7IconFamily({ children }: { children: ReactNode }) {
  return <IconFamilyProvider family={family}>{children}</IconFamilyProvider>;
}
