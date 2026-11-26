/**
 * Haptic feedback with a graceful degradation chain.
 *
 * Resolution order:
 *   1. Host shell bridge — the native container may expose a haptic function.
 *   2. `navigator.vibrate` — available on Android WebView.
 *   3. No-op.
 *
 * iOS WKWebView has no vibrate API, so without a host bridge haptics are
 * silently unavailable there. That is stated plainly in the docs rather than
 * faked with a visual substitute.
 */
export type HapticType = "light" | "medium" | "success" | "warning";

type HapticBridge = { haptic?: (type: HapticType) => void };

/**
 * Vibration patterns (ms) used when falling back to `navigator.vibrate`.
 * Success and warning use distinguishable pulse trains.
 */
const VIBRATE_PATTERN: Record<HapticType, number | number[]> = {
  light: 10,
  medium: 20,
  success: [10, 30, 10],
  warning: [20, 40, 20],
};

function readBridge(): HapticBridge | undefined {
  if (typeof window === "undefined") return undefined;
  const scope = window as unknown as Record<string, HapticBridge | undefined>;
  // `__HOS7__` is the canonical channel; `__AGUI__` stays honoured so existing
  // host shells keep working.
  return scope.__HOS7__ ?? scope.__AGUI__;
}

/** Which layer of the chain would handle a haptic request right now. */
export function hapticSupport(): "bridge" | "vibrate" | "none" {
  if (typeof readBridge()?.haptic === "function") return "bridge";
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    return "vibrate";
  }
  return "none";
}

/**
 * Fire a haptic pulse. Never throws — a host bridge that misbehaves must not
 * take an interaction down with it.
 */
export function haptic(type: HapticType): void {
  const bridge = readBridge();
  if (typeof bridge?.haptic === "function") {
    try {
      bridge.haptic(type);
      return;
    } catch {
      // Fall through to the next layer of the chain.
    }
  }

  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(VIBRATE_PATTERN[type]);
    } catch {
      // Ignore: haptics are an enhancement, never a requirement.
    }
  }
}
