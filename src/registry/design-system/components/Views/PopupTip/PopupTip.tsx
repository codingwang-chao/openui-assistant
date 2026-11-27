/* eslint-disable react-refresh/only-export-components */
import * as React from "react";
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon";
import { cn } from "@/registry/design-system/lib/utils";
import { Popup } from "@/registry/design-system/components/Container/Popup";
import type { PopupDirection, PopupArrowPosition } from "@/registry/design-system/components/Container/Popup";
import "@/registry/design-system/styles/harmony-heiti-fallback.css";
import defaultImageSrcAsset from "./assets/popup-tip-default-image.png"
const defaultImageSrc = (defaultImageSrcAsset as unknown as { src: string }).src

// ─── Variant constants (aligned with DSL 类型 attribute) ───
const popupTipTypes = [
  "Text",
  "Text inline",
  "multiline text",
  "multiline text inline",
  "Full pattern",
  "Full pattern inline",
] as const;
type PopupTipType = (typeof popupTipTypes)[number];

// ─── Props (DSL ↔ Prop 硬对齐) ───
// DSL propDefMap key  → Prop      → default
// visible_27_7        → close     → true
// visible_27_9        → image     → true
// visible_27_11       → Link      → true
// name (variant)      → 类型      → "Text"
export interface PopupTipProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** 类型: variant selector (DSL: 类型) */
  类型?: PopupTipType;
  /** close button visibility (DSL: visible_27_7 / close) */
  close?: boolean;
  /** image slot visibility (DSL: visible_27_9 / image) */
  image?: boolean;
  /** link buttons visibility (DSL: visible_27_11 / Link) */
  Link?: boolean;
  /** Primary text (single-line for Text variants, title for Full pattern) */
  title?: string;
  /** Secondary / description text (multiline / Full pattern) */
  description?: string;
  /** First link text (default: "Text button") */
  linkText1?: string;
  /** Second link text (default: "Text button") */
  linkText2?: string;
  /** Image source URL (Full pattern) */
  imageSrc?: string;
  /** Close button click handler */
  onClose?: () => void;
  /** 箭头指向方向（透传至 Popup 容器，DSL: 方向） */
  方向?: PopupDirection;
  /** 箭头在边上的位置：1=起始端, 2=居中, 3=末尾端（透传至 Popup 容器，DSL: 箭头） */
  箭头?: PopupArrowPosition;
  /** 是否显示箭头（透传至 Popup 容器，inline 变体始终不显示） */
  showArrow?: boolean;
}

const popupTipDefaultText =
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const popupTipDefaultDescription =
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const popupTipDefaultTitle = "Title";
const popupTipDefaultLinkText = "Text button";
const harmonyBodyFont = {
  fontFamily: "HarmonyHeiTi, HarmonyHeiTi-Regular, var(--font-sans)",
} as const;
const harmonyMediumFont = {
  fontFamily: "HarmonyHeiTi, HarmonyHeiTi-Medium, var(--font-sans)",
} as const;

// ─── Close icon (local HM Symbol xmark) ───
function CloseIcon({
  className,
  ...props
}: Omit<React.ComponentProps<typeof HMSymbolIcon>, "name" | "size">) {
  return (
    <HMSymbolIcon
      {...props}
      className={cn("size-[18px] shrink-0 cursor-pointer", className)}
      name="xmark"
      size={18}
    />
  );
}

// ─── Text link (for multiline / Full pattern action links) ───
function TextLink({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "w-[75px] h-5 shrink-0",
        "text-[14px] font-medium leading-[20px]",
        "text-[var(--harmony-font-emphasize)]",
        "truncate",
        className,
      )}
      style={harmonyMediumFont}
    >
      {children}
    </p>
  );
}

// ─── PopupTipArrow (保留导出，向后兼容；箭头现由 Popup 容器渲染) ───
function PopupTipArrow() {
  return (
    <div
      aria-hidden="true"
      className="absolute left-6 top-[-6px] z-[1] h-3 w-3 rotate-45 rounded-[2px]"
      style={{ background: "var(--COMPONENT_ULTRA_THICK_fill)" }}
    />
  );
}

// ─── Component ───
function PopupTip({
  类型 = "Text",
  close = true,
  image = true,
  Link = true,
  title,
  description,
  linkText1 = popupTipDefaultLinkText,
  linkText2 = popupTipDefaultLinkText,
  imageSrc,
  onClose,
  方向 = "Up",
  箭头 = "1",
  showArrow = true,
  className,
  style,
  ...props
}: PopupTipProps) {
  const isInline = 类型.includes("inline");
  const isText = 类型.startsWith("Text");
  const isMultiline = 类型.startsWith("multiline");
  const isFullPattern = 类型.startsWith("Full pattern");

  const gapPx = isText ? 10 : 12;
  const gapClass =
    gapPx === 10 ? "gap-2.5" : "gap-3";
  const resolvedTitle = title ?? (isFullPattern ? popupTipDefaultTitle : popupTipDefaultText);
  const resolvedDescription = description ?? popupTipDefaultDescription;
  const resolvedImageSrc = imageSrc ?? defaultImageSrc;

  const effectiveShowArrow = showArrow && !isInline;

  return (
    <Popup
      方向={方向}
      箭头={箭头}
      arrow={effectiveShowArrow}
      glass={!isInline}
      className={cn(
        "hm-popup-tip !w-[312px] !h-auto !block",
        !isInline && "drop-shadow-[0_0_50px_rgba(0,0,0,0.15)]",
        className,
      )}
      style={{
        ...(isInline && {
          "--popup-surface-bg": "var(--harmony-comp-background-tertiary)",
        } as React.CSSProperties),
        ...style,
      }}
      {...props}
    >
      <div
        className={cn(
          "relative z-[2] isolate overflow-hidden flex flex-row items-start",
          "w-full",
          gapClass,
          // Border radius (DSL: cornerRadius=20)
          "rounded-[20px]",
          "backdrop-blur-none",
          // Padding (DSL: autoLayout padding)
          isText && !isInline && "p-3", // Text: 12px
          isText && isInline && "py-2 px-4", // Text inline: 8px 16px
          !isText && "p-3", // multiline / Full pattern: 12px
          // Text variants: center align; multiline / Full pattern: flex-start
          isText && "items-center",
        )}
      >
        {/* ── Image slot (Full pattern only) ── */}
        {isFullPattern && image && (
          <div
            className="size-8 shrink-0 rounded-lg bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${resolvedImageSrc})` }}
          />
        )}

        {/* ── Content column ── */}
        <div
          className={cn(
            "flex flex-col items-start flex-1 min-w-0",
            !isText && "gap-2", // 8px gap between rows
            isText && "gap-0", // single row, no column gap
          )}
        >
          {/* ── Primary row: title/text + close button ── */}
          <div
            className={cn(
              "flex flex-row w-full",
              gapClass,
              isText ? "items-center" : "items-start",
            )}
          >
            {/* Title / main text */}
            {isFullPattern ? (
              <p
                className={cn(
                  "text-[16px] font-medium leading-[22px]",
                  "text-[var(--harmony-font-primary)]",
                  "line-clamp-1 flex-1 min-w-0",
                )}
                style={harmonyMediumFont}
              >
                {resolvedTitle}
              </p>
            ) : isMultiline ? (
              <p
                className={cn(
                  "text-[14px] font-normal leading-[19px]",
                  "text-[var(--harmony-font-secondary)]",
                  "line-clamp-2 h-[38px] flex-1 min-w-0 overflow-hidden text-ellipsis break-all whitespace-normal",
                )}
                style={harmonyBodyFont}
              >
                {resolvedDescription}
              </p>
            ) : (
              <p
                className={cn(
                  "text-[14px] font-normal leading-[20px]",
                  "text-[var(--harmony-font-primary)]",
                  "line-clamp-1 h-5 flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap",
                )}
                style={harmonyBodyFont}
              >
                {resolvedTitle}
              </p>
            )}

            {/* Close button */}
            {close && (
              <CloseIcon
                className={cn(
                  isText && "mt-0.5",
                )}
                onClick={onClose}
              />
            )}
          </div>

          {/* ── Secondary row: title row for Full pattern (description below title) ── */}
          {isFullPattern && (
            <p
              className={cn(
                "text-[14px] font-normal leading-[19px]",
                "text-[var(--harmony-font-secondary)]",
                "line-clamp-2 h-[38px] w-full overflow-hidden text-ellipsis break-all whitespace-normal",
              )}
              style={harmonyBodyFont}
            >
              {resolvedDescription}
            </p>
          )}

          {/* ── Links row (multiline / Full pattern) ── */}
          {(isMultiline || isFullPattern) && Link && (
            <div className="flex flex-row items-center gap-4 w-full">
              <TextLink>{linkText1}</TextLink>
              <TextLink>{linkText2}</TextLink>
            </div>
          )}
        </div>
      </div>
    </Popup>
  );
}

export { PopupTip, popupTipTypes, CloseIcon, TextLink, PopupTipArrow };
export type { PopupTipType };
