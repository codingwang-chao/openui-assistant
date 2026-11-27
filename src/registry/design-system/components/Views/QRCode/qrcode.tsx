
/* eslint-disable react-refresh/only-export-components */
import { cn } from "@/registry/design-system/lib/utils";

import defaultAvatarImgAsset from "@/registry/design-system/assets/image/avatar.png"
const defaultAvatarImg = (defaultAvatarImgAsset as unknown as { src: string }).src
import defaultIconImgAsset from "@/registry/design-system/assets/image/appicon.png"
const defaultIconImg = (defaultIconImgAsset as unknown as { src: string }).src
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon";

import "./qrcode.css";

/* ─── Variant enums: 硬对齐 Pixso DSL ─── */

const qrCodeTypes = ["Routine", "Avatar", "Icon", "Default"] as const;
const qrCodeStates = ["Default", "Error", "Loading"] as const;

type QRCodeType = (typeof qrCodeTypes)[number];
type QRCodeState = (typeof qrCodeStates)[number];

/* ─── QR matrix: extracted from the original 21×21 Pixso asset ─── */

const QR_CODE_MATRIX = [
  "111111101110101111111",
  "100000101010101000001",
  "101110101001001011101",
  "101110101111101011101",
  "101110100000001011101",
  "100000101100001000001",
  "111111101010101111111",
  "000000000111100000000",
  "110011100100000101111",
  "001110011100110011110",
  "110110110100111101001",
  "110011001100001001110",
  "011001100011110101101",
  "000000001000000010010",
  "111111100110111001111",
  "100000101001111110111",
  "101110101000110010000",
  "101110100001101001111",
  "101110100111100100100",
  "100000101001101001100",
  "111111101000000011001",
] as const;

const QR_CODE_PATH = QR_CODE_MATRIX.flatMap((row, y) =>
  Array.from(row, (cell, x) =>
    cell === "1" ? `M${x} ${y}h1v1h-1z` : "",
  ),
).join("");

/* ─── Props ─── */

interface QRCodeProps {
  /** 二维码类型：Routine=纯二维码 | Avatar=居中头像 | Icon=居中图标 | Default=纯二维码 */
  类型?: QRCodeType;
  /** 二维码状态：Default=正常 | Error=过期+刷新 | Loading=加载中 */
  状态?: QRCodeState;
  /** 头像图片地址（类型=Avatar 时使用） */
  avatarSrc?: string;
  /** 图标图片地址（类型=Icon 时使用） */
  iconSrc?: string;
  /** 过期文案（状态=Error 时使用，默认 "The QR code has expired, click refresh"） */
  errorText?: string;
  /** 点击刷新回调（状态=Error 时可用） */
  onRefresh?: () => void;
  className?: string;
}

/* ─── Component ─── */

function QRCode({
  类型: type = "Routine",
  状态: state = "Default",
  avatarSrc,
  iconSrc,
  errorText = "The QR code has expired, click refresh",
  onRefresh,
  className,
}: QRCodeProps) {
  const isDimmed = state === "Error" || state === "Loading";
  const showAvatar = type === "Avatar" && state === "Default";
  const showIcon = type === "Icon" && state === "Default";
  const showError = state === "Error";
  const showLoading = state === "Loading";

  return (
    <div
      className={cn("qrcode-container", className)}
      data-type={type}
      data-state={state}
    >
      {/* QR Code base layer — token-aware SVG reconstructed from the Pixso matrix */}
      <div className={cn("qrcode-area", isDimmed && "qrcode-area--dimmed")}>
        <QRCodeGraphic />
      </div>

      {/* Avatar overlay: 56×56 圆形占位 */}
      {showAvatar && (
        <div className="qrcode-avatar-layer">
          <div className="qrcode-avatar-placeholder">
            <img
              src={avatarSrc || defaultAvatarImg}
              alt="avatar"
            />
          </div>
        </div>
      )}

      {/* Icon overlay: 56×56 圆角方形占位，圆角 14px */}
      {showIcon && (
        <div className="qrcode-icon-layer">
          <div className="qrcode-icon-placeholder">
            <img
              src={iconSrc || defaultIconImg}
              alt="app icon"
            />
          </div>
        </div>
      )}

      {/* Error state */}
      {showError && (
        <div className="qrcode-error-layer">
          <button
            type="button"
            className="qrcode-refresh-icon"
            onClick={onRefresh}
            aria-label="Refresh QR code"
          >
            <RefreshIcon />
          </button>
          <p className="qrcode-error-text">{errorText}</p>
        </div>
      )}

      {/* Loading state */}
      {showLoading && (
        <div className="qrcode-loading-layer">
          <LoadingSpinner />
        </div>
      )}
    </div>
  );
}

function QRCodeGraphic() {
  return (
    <svg
      aria-label="QR Code"
      className="qrcode-svg"
      role="img"
      shapeRendering="crispEdges"
      viewBox="0 0 21 21"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect className="qrcode-svg__background" height="21" width="21" />
      <path className="qrcode-svg__modules" d={QR_CODE_PATH} />
    </svg>
  );
}

/* ─── Refresh Icon (Pixso: .refresh 40×40 arrow_clockwise) ─── */

function RefreshIcon() {
  return <HMSymbolIcon name="arrow_clockwise" size={24} />;
}

/* ─── Loading Spinner (static, no animation) ─── */

function LoadingSpinner() {
  const size = 40;
  const orbitRadius = 14.6;
  const orbitStrokeWidth = 2.17;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="20"
        cy="20"
        r={orbitRadius}
        stroke="currentColor"
        strokeWidth={orbitStrokeWidth}
      />
    </svg>
  );
}

/* ─── Exports ─── */

export { QRCode, qrCodeTypes, qrCodeStates };
export type { QRCodeProps, QRCodeType, QRCodeState };
