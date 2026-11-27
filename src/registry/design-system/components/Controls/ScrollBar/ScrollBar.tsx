import * as React from "react";
import { cn } from "@/registry/design-system/lib/utils";

export type ScrollBarStatus = "normal" | "press";

export interface ScrollBarThumbProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 滚动条状态：normal（默认 4px 宽）/ press（按下态 8px 宽） */
  状态?: ScrollBarStatus;
}

/**
 * ScrollBarThumb — 鸿蒙风格滚动条滑块
 *
 * Pixso 真值来源：5410:23811
 * - normal: 4×80, borderRadius=16, opacity=0.4, fill=comp_foreground_primary
 * - press:  8×80, borderRadius=16, opacity=0.4, fill=comp_foreground_primary
 *
 * 滑块始终右对齐于容器（horizontalConstraint: MAX）。
 */
const ScrollBarThumb = React.forwardRef<HTMLDivElement, ScrollBarThumbProps>(
  ({ 状态 = "normal", className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="scrollbar"
        aria-valuenow={undefined}
        className={cn(
          "flex h-20 w-8 items-center justify-end",
          className,
        )}
        {...props}
      >
        <div
          className={cn(
            "h-full rounded-full bg-[rgba(0,0,0,1)] opacity-40 transition-[width] duration-150 ease-out",
            状态 === "press" ? "w-2" : "w-1",
          )}
        />
      </div>
    );
  },
);
ScrollBarThumb.displayName = "ScrollBarThumb";

export interface ScrollBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 滚动方向 */
  orientation?: "horizontal" | "vertical";
}

/**
 * ScrollBar — 鸿蒙风格滚动条容器
 *
 * 包裹 ScrollBarThumb 使用，提供滚动条轨道区域。
 * 默认竖直方向，滑块高度 80px，轨道容器 32×80。
 */
const ScrollBar = React.forwardRef<HTMLDivElement, ScrollBarProps>(
  ({ orientation = "vertical", className, ...props }, ref) => {
    if (orientation === "horizontal") {
      return (
        <div
          ref={ref}
          className={cn(
            "flex h-8 w-20 items-center",
            className,
          )}
          {...props}
        >
          <div className="h-1 w-full rounded-full bg-[rgba(0,0,0,1)] opacity-40 transition-[height] duration-150 ease-out" />
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          "flex h-20 w-8",
          className,
        )}
        {...props}
      />
    );
  },
);
ScrollBar.displayName = "ScrollBar";

export { ScrollBar, ScrollBarThumb };
