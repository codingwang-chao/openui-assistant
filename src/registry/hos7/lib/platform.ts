/**
 * Capability probes for the WebView environments HOS7 ships into.
 *
 * HOS7 components run inside mobile WebViews where feature support is uneven:
 * iOS WKWebView has no `vibrate` and (on older versions) no `scrollend`, while
 * Android WebView follows Chrome. Every probe degrades silently rather than
 * throwing, and each is written so it can run during SSR or in jsdom.
 */

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

/**
 * `scrollend` lets the wheel picker commit a value the moment scrolling stops.
 * Without it the picker falls back to a 180ms idle timer.
 */
export function supportsScrollEnd(): boolean {
  if (typeof document === "undefined") return false;
  return "onscrollend" in document.documentElement;
}

/** `navigator.vibrate` — available on Android WebView, absent on iOS. */
export function supportsVibrate(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

/** Liquid-glass materials need backdrop-filter; otherwise they fall back to a solid tint. */
export function supportsBackdropFilter(): boolean {
  if (!hasWindow() || typeof CSS === "undefined" || typeof CSS.supports !== "function") {
    return false;
  }
  return (
    CSS.supports("backdrop-filter", "blur(1px)") ||
    CSS.supports("-webkit-backdrop-filter", "blur(1px)")
  );
}

/** `visualViewport` is how iOS reports the software keyboard overlay. */
export function supportsVisualViewport(): boolean {
  return hasWindow() && typeof window.visualViewport !== "undefined" && window.visualViewport !== null;
}

/**
 * Whether the software keyboard resizes the layout viewport instead of
 * overlaying it. Android with `interactive-widget=resizes-content` shrinks the
 * layout (so the keyboard inset is always 0), while iOS overlays the keyboard
 * and requires visualViewport math. There is no direct feature query, so this
 * infers from whether the visual viewport currently differs from the layout
 * viewport.
 */
export function keyboardResizesLayout(): boolean {
  if (!supportsVisualViewport()) return true;
  const vv = window.visualViewport!;
  return Math.abs(window.innerHeight - vv.height) < 1;
}

/** Honour the OS reduced-motion setting. */
export function prefersReducedMotion(): boolean {
  if (!hasWindow() || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Coarse pointer means touch-first interaction (no hover affordances). */
export function isCoarsePointer(): boolean {
  if (!hasWindow() || typeof window.matchMedia !== "function") return true;
  return window.matchMedia("(pointer: coarse)").matches;
}
