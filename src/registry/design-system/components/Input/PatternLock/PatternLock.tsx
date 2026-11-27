import { forwardRef, useCallback, useRef, useState, useMemo } from "react";
import type { PointerEvent } from "react";
import { cn } from "@/registry/design-system/lib/utils";

/**
 * PatternLock — 3×3 九宫格图案锁屏组件
 *
 * Pixso 来源: https://pixso.cn/app/design/d0WMuB0Im216ZfRVW4uwyQ?item-id=40:35507
 * item-id: 40:35507
 *
 * Dot 状态（Light 主题）:
 * - 默认态: 无外层圆，仅内层圆 icon-primary 黑色 (var(--harmony-icon-primary))
 * - 选中态: 外层圆出现，内层圆放大 1px 并变为品牌蓝 var(--harmony-brand)
 * - 错误态: 内层圆红色 #E84026，外层圆浅灰，连线灰色
 */

/* ------------------------------------------------------------------ */
/*  常量                                                               */
/* ------------------------------------------------------------------ */

/** 3×3 网格的 9 个点中心坐标（相对 210×210 组件） */
const GRID_CENTERS: readonly [number, number][] = [
  [9, 9],
  [105, 9],
  [201, 9],
  [9, 105],
  [105, 105],
  [201, 105],
  [9, 201],
  [105, 201],
  [201, 201],
] as const;

/** 触摸目标半径（大于视觉点便于手指操作） */
const TOUCH_RADIUS = 36;

/** 外层圆直径 */
const OUTER_DIAMETER = 18;
/** 外层圆半径 */
const OUTER_RADIUS = OUTER_DIAMETER / 2;
/** 内层圆半径 */
const INNER_RADIUS = 7;

/** 线宽 */
const LINE_WIDTH = 12;

/** 组件尺寸 */
const VIEWBOX_SIZE = 210;

/* ------------------------------------------------------------------ */
/*  类型                                                               */
/* ------------------------------------------------------------------ */

export interface PatternLockProps {
  /** 当前已选中的点索引数组，0–8 */
  value?: number[];
  /** 选中变化回调（手指滑动过程中持续触发） */
  onChange?: (selected: number[]) => void;
  /** 手势结束回调（手指抬起时触发，会收到完整 pattern） */
  onComplete?: (pattern: number[]) => void;
  /** 禁用交互 */
  disabled?: boolean;
  /** 错误态（红色高亮） */
  error?: boolean;
  /** 外层圆颜色 */
  outerColor?: string;
  /** 内层圆颜色 */
  innerColor?: string;
  /** 选中态内层圆颜色 */
  selectedInnerColor?: string;
  /** 错误态颜色 */
  errorColor?: string;
  /** 连线颜色 */
  lineColor?: string;
  /** 自定义类名 */
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  工具函数                                                           */
/* ------------------------------------------------------------------ */

/** 查找距离 (cx,cy) 最近的网格点索引，超出 TOUCH_RADIUS 则返回 -1 */
function hitTest(
  cx: number,
  cy: number,
  selected: number[],
): number {
  let best = -1;
  let bestDist = TOUCH_RADIUS;
  for (let i = 0; i < GRID_CENTERS.length; i++) {
    // 已选中的点不再触发
    if (selected.includes(i)) continue;
    const [px, py] = GRID_CENTERS[i];
    const dx = cx - px;
    const dy = cy - py;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

/** 获取 SVG 坐标（相对于组件 viewBox） */
function getSvgCoords(
  el: SVGSVGElement,
  clientX: number,
  clientY: number,
): { x: number; y: number } {
  const pt = el.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = el.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const svgPt = pt.matrixTransform(ctm.inverse());
  return { x: svgPt.x, y: svgPt.y };
}

/** 生成两点之间的连线路径（锥形/圆角连接） */
function connectionPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return "";

  // 单位法向量
  const nx = -dy / len;
  const ny = dx / len;

  // 半宽
  const hw = LINE_WIDTH / 2;

  const sx = x1;
  const sy = y1;
  const ex = x2;
  const ey = y2;

  return [
    `M ${sx + nx * hw} ${sy + ny * hw}`,
    `L ${ex + nx * hw} ${ey + ny * hw}`,
    `A ${hw} ${hw} 0 0 1 ${ex - nx * hw} ${ey - ny * hw}`,
    `L ${sx - nx * hw} ${sy - ny * hw}`,
    `A ${hw} ${hw} 0 0 1 ${sx + nx * hw} ${sy + ny * hw}`,
    "Z",
  ].join(" ");
}

/* ------------------------------------------------------------------ */
/*  组件                                                               */
/* ------------------------------------------------------------------ */

export const PatternLock = forwardRef<HTMLDivElement, PatternLockProps>(
  (
    {
      value,
      onChange,
      onComplete,
      disabled = false,
      error = false,
      outerColor = "var(--hm-pattern-lock-outer-color, var(--harmony-icon-fourth, rgba(0, 0, 0, 0.2)))",
      innerColor = "var(--harmony-icon-primary, rgba(0, 0, 0, 0.898))",
      selectedInnerColor = "var(--harmony-brand, #0a59f7)",
      errorColor = "#e84026",
      lineColor = "var(--harmony-icon-fourth, rgba(0, 0, 0, 0.2))",
      className,
    },
    ref,
  ) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const [internalSelected, setInternalSelected] = useState<number[]>([]);
    const [hoverIndex, setHoverIndex] = useState<number>(-1);
    const isDragging = useRef(false);

    // 受控/非受控
    const selected = value !== undefined ? value : internalSelected;

    // 决定线的颜色（error 态保持灰色）
    const activeLineColor = lineColor;

    const activeInnerColor = error
        ? errorColor
        : selectedInnerColor;

    const addPoint = useCallback(
      (index: number) => {
        if (disabled) return;
        if (index < 0 || index > 8) return;
        const next = [...selected, index];
        if (value === undefined) setInternalSelected(next);
        onChange?.(next);
      },
      [disabled, selected, value, onChange],
    );

    const endGesture = useCallback(() => {
      if (!isDragging.current) return;
      isDragging.current = false;
      setHoverIndex(-1);
      if (selected.length > 0) {
        onComplete?.(selected);
      }
    }, [selected, onComplete]);

    const handlePointerDown = useCallback(
      (e: PointerEvent<SVGSVGElement>) => {
        if (disabled) return;
        e.preventDefault();
        (e.target as Element).setPointerCapture?.(e.pointerId);
        isDragging.current = true;

        // 开始新图案时清空
        const next: number[] = [];
        if (value === undefined) setInternalSelected(next);
        onChange?.(next);

        const svg = svgRef.current;
        if (!svg) return;

        const { x, y } = getSvgCoords(svg, e.clientX, e.clientY);
        const idx = hitTest(x, y, []);
        if (idx >= 0) {
          const updated = [...next, idx];
          if (value === undefined) setInternalSelected(updated);
          onChange?.(updated);
        }
      },
      [disabled, value, onChange],
    );

    const handlePointerMove = useCallback(
      (e: PointerEvent<SVGSVGElement>) => {
        if (!isDragging.current || disabled) return;
        e.preventDefault();

        const svg = svgRef.current;
        if (!svg) return;

        const { x, y } = getSvgCoords(svg, e.clientX, e.clientY);
        const idx = hitTest(x, y, selected);
        setHoverIndex(idx);

        if (idx >= 0) {
          addPoint(idx);
        }
      },
      [disabled, selected, addPoint],
    );

    const handlePointerUp = useCallback(
      (e: PointerEvent<SVGSVGElement>) => {
        e.preventDefault();
        (e.target as Element).releasePointerCapture?.(e.pointerId);
        endGesture();
      },
      [endGesture],
    );

    // 已选中的点坐标序列（用于连线）
    const selectedCoords = useMemo(
      () => selected.map((i) => GRID_CENTERS[i]),
      [selected],
    );

    // 连线路径（依次连接相邻点）
    const lineSegments = useMemo(() => {
      const paths: string[] = [];
      for (let i = 1; i < selectedCoords.length; i++) {
        const [x1, y1] = selectedCoords[i - 1];
        const [x2, y2] = selectedCoords[i];
        paths.push(connectionPath(x1, y1, x2, y2));
      }
      return paths;
    }, [selectedCoords]);

    // 拖拽中的临时连线（从最后一个选中点到当前悬浮位置）
    const dragLine = useMemo(() => {
      if (!isDragging.current || hoverIndex < 0) return null;
      if (selectedCoords.length === 0) return null;

      const last = selectedCoords[selectedCoords.length - 1];
      const [hx, hy] = GRID_CENTERS[hoverIndex];
      return connectionPath(last[0], last[1], hx, hy);
    }, [selectedCoords, hoverIndex]);

    return (
      <div ref={ref} className={cn("hm-pattern-lock inline-flex select-none", className)}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
          width={VIEWBOX_SIZE}
          height={VIEWBOX_SIZE}
          className={cn(
            "touch-none overflow-visible",
            disabled && "opacity-40 pointer-events-none",
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{ cursor: disabled ? "default" : "pointer" }}
        >
          {/* ---------- 连线层 ---------- */}
          {lineSegments.map((d, i) => (
            <path
              key={`line-${i}`}
              d={d}
              fill={activeLineColor}
              stroke="none"
            />
          ))}

          {/* 拖拽中预览线 */}
          {dragLine && (
            <path
              d={dragLine}
              fill={activeLineColor}
              stroke="none"
              opacity={0.5}
            />
          )}

          {/* ---------- 点层 ---------- */}
          {GRID_CENTERS.map(([cx, cy], i) => {
            const isSelected = selected.includes(i);

            const showOuter = isSelected || error;

            return (
              <g key={`point-${i}`}>
                {/* 外层圆环 18×18 — 选中/错误/ON 态显示，始终浅灰 icon-fourth */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={OUTER_RADIUS}
                  fill="none"
                  stroke={outerColor}
                  strokeWidth={2}
                  opacity={showOuter ? 1 : 0}
                  style={{ transition: "opacity 0.15s ease" }}
                />
                {/* 内层圆 r=7 — 默认 icon-primary 黑色，选中/错误/成功变色 */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? INNER_RADIUS + 1 : INNER_RADIUS}
                  fill={isSelected ? activeInnerColor : innerColor}
                  stroke="none"
                  style={{
                    transition: "r 0.15s ease, fill 0.15s ease",
                  }}
                />
              </g>
            );
          })}
        </svg>
      </div>
    );
  },
);

PatternLock.displayName = "PatternLock";
