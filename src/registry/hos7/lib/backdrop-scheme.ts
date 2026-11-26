import { useEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "./platform";

/**
 * Which way a floating surface is lit — the `scheme` axis `NavigationBar` and
 * `MiniPlayer` both carry. `light` is a light backdrop under dark ink; `dark`
 * is a dark backdrop under light ink.
 */
export type BackdropScheme = "light" | "dark";

/**
 * Reading a backdrop, so a glass surface can pick black or white ink from it.
 *
 * This is the OPTIONAL layer over a declared `scheme`, not a replacement for
 * it (CONVENTIONS §1.18). The declaration is the floor and the fallback: every
 * path out of this file that cannot produce a number hands the declared value
 * straight back, so a surface is never left in an undecided state.
 *
 * ## What can actually be read
 *
 * No browser hands script the pixels behind a `backdrop-filter` — that result
 * goes to the compositor and never comes back. So what is sampled here is not
 * the composited image the user sees; it is the *known* background: the
 * elements the surface is stacked over, read through `elementsFromPoint` and
 * their computed styles, plus real pixels for a decoded `<img>`. That is an
 * approximation of the backdrop, and calling it anything else would be a lie.
 *
 * Three things it deliberately cannot read, each degrading to "no signal":
 *  - a cross-origin `<img>` (`getImageData` throws `SecurityError` the moment
 *    the canvas is tainted — caught, not prevented);
 *  - a CSS `background-image`, gradient or `url()` alike: the url form is not
 *    a decoded bitmap this code can reach synchronously, and a gradient has no
 *    single colour at a point without re-implementing the painting rules;
 *  - anything painted by a filter, blend mode or the surface's own material.
 *
 * ## Why one signal
 *
 * The design call, 2026-08-04, after seeing all three candidates rendered: the
 * backdrop is sampled ONCE per frame into ONE lightness, and the ink flips
 * whole. Not per-glyph, not per-half. The known cost is that at roughly 15% of
 * scroll positions on a real music page the bar straddles a white card and a
 * dark cover, and there no single ink is right — accepted, on record, rather
 * than worked around.
 */

/**
 * Where the ink crosses over, in L*.
 *
 * Not a taste number: black and white text reach equal WCAG contrast against a
 * backdrop of relative luminance Y = sqrt(1.05 x 0.05) - 0.05 = 0.1791, which
 * is L* 49.4. Rounded to 50 — inside a band of +/-14 the 0.6 is noise, and a
 * round pivot is a number a reader can check.
 */
export const BACKDROP_SCHEME_PIVOT = 50;

/**
 * Hysteresis half-band, in L*. The ink flips only once the backdrop crosses
 * the pivot by this much AGAINST the direction it currently reads.
 *
 * Measured on the demo page that produced §1.18's numbers — a 352x40 bar
 * walked down a real 2126px music page: no hysteresis flips the ink 10 times,
 * +/-6 still flips it 10 times, +/-14 flips it 4. 14 is where the curve
 * flattens; wider than this the band starts eating real transitions (a bar
 * genuinely parked on a dark cover keeps light-mode ink) without buying
 * another flip back. Four flips down a whole page is the accepted cost, not a
 * bug to be tuned away: the two closest survivors are 60px apart, about 30ms
 * at a 2000px/s flick.
 */
export const BACKDROP_SCHEME_HYSTERESIS = 14;

/**
 * Where along the surface the backdrop is read, as fractions of its width, on
 * its vertical midline.
 *
 * Three points, and three is a decision rather than a default. One centre
 * point is blind to the split case entirely — it reports whatever happens to
 * sit under the seam. Three reads both halves and the middle, which is the
 * fewest that lets a majority form, and they still collapse into ONE mean
 * lightness, because one signal is what was asked for. More points cannot fix
 * the split; they can only describe it in more detail, and the decision was to
 * accept the split rather than react to it. Each point costs a hit-test plus a
 * `getComputedStyle` walk, so the count is also the frame budget.
 *
 * Inset to 1/6 and 5/6 rather than the edges: a pill has 100px corners, and a
 * point on the corner reads whatever is diagonally outside it.
 */
export const BACKDROP_SAMPLE_POINTS = [1 / 6, 1 / 2, 5 / 6] as const;

interface Rgba {
  r: number;
  g: number;
  b: number;
  /** 0..1 */
  a: number;
}

/**
 * `getComputedStyle` always resolves a colour to `rgb(r, g, b)` or
 * `rgba(r, g, b, a)` — modern engines may use the space-separated form, so both
 * are accepted. Anything else (a named keyword that did not resolve, `color()`
 * in a wide gamut) returns null and counts as no signal.
 */
function parseColor(value: string): Rgba | null {
  const match = /^rgba?\(([^)]+)\)$/.exec(value.trim());
  if (!match) return null;
  const parts = match[1]
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(Number);
  if (parts.length < 3 || parts.slice(0, 3).some((n) => !Number.isFinite(n))) return null;
  const alpha = parts.length > 3 && Number.isFinite(parts[3]) ? parts[3] : 1;
  return { r: parts[0], g: parts[1], b: parts[2], a: Math.min(Math.max(alpha, 0), 1) };
}

/** Source-over compositing, `top` painted onto `bottom`. */
function over(top: Rgba, bottom: Rgba): Rgba {
  const a = top.a + bottom.a * (1 - top.a);
  if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
  const blend = (t: number, b: number) => (t * top.a + b * bottom.a * (1 - top.a)) / a;
  return { r: blend(top.r, bottom.r), g: blend(top.g, bottom.g), b: blend(top.b, bottom.b), a };
}

/** Flattens a front-to-back layer stack whose last member is opaque. */
function flatten(layers: Rgba[]): Rgba {
  let result = layers[layers.length - 1];
  for (let i = layers.length - 2; i >= 0; i -= 1) result = over(layers[i], result);
  return result;
}

/** WCAG relative luminance of an opaque colour. */
function relativeLuminance({ r, g, b }: Rgba): number {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * CIE L* from relative luminance. Perceptual, which is the whole reason the
 * hysteresis band is expressible as a single number: 14 units of L* is about
 * the same visual step at both ends of the range, where 14 units of Y is not.
 */
export function toLightness(luminance: number): number {
  const y = Math.min(Math.max(luminance, 0), 1);
  return y <= 216 / 24389 ? (y * 24389) / 27 : 116 * Math.cbrt(y) - 16;
}

/**
 * The hysteresis rule, pure so it can be tested without a DOM.
 *
 * Reads as: keep what you have until the backdrop is decisively the other
 * thing. `previous` is the scheme currently painted, which is why the caller
 * threads the RESOLVED value back in rather than the last sample — after a
 * degrade the surface is showing the declared scheme, and the next sample has
 * to be judged against what is on screen.
 */
export function schemeForLightness(
  lightness: number,
  previous: BackdropScheme,
  hysteresis: number = BACKDROP_SCHEME_HYSTERESIS,
): BackdropScheme {
  if (previous === "light") {
    return lightness < BACKDROP_SCHEME_PIVOT - hysteresis ? "dark" : "light";
  }
  return lightness > BACKDROP_SCHEME_PIVOT + hysteresis ? "light" : "dark";
}

/**
 * One reusable 1x1 canvas for every image sample in the document. A canvas per
 * call would allocate three per frame; a tainted one is never reused because
 * `drawImage` taints per-draw, and the taint is checked by the read that
 * follows it.
 */
let scratch: HTMLCanvasElement | null = null;

/**
 * The colour of a decoded `<img>` at a viewport point.
 *
 * `object-fit` is honoured (fill / contain / cover, with `none` and
 * `scale-down` treated as contain) because a square cover inside a non-square
 * box is exactly the case this component ships into, and an unmapped read
 * there samples the wrong part of the artwork. `object-position` is assumed to
 * be the 50%/50% default — a caller who moves it gets a slightly wrong sample,
 * which is one more approximation on a stack that is already approximate.
 *
 * Returns null — never a guess — when the image has not decoded, when there is
 * no 2D context, or when the canvas is tainted. A cross-origin image throws
 * `SecurityError` out of `getImageData`; that is caught here and reported as
 * "no signal", which the caller turns into the declared scheme.
 */
function imageColorAt(image: HTMLImageElement, x: number, y: number): Rgba | null {
  if (!image.complete || image.naturalWidth === 0 || image.naturalHeight === 0) return null;
  const rect = image.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;

  const fit = getComputedStyle(image).objectFit;
  const natural = { w: image.naturalWidth, h: image.naturalHeight };
  const scaleX = rect.width / natural.w;
  const scaleY = rect.height / natural.h;
  let sx = scaleX;
  let sy = scaleY;
  if (fit === "cover") {
    sx = sy = Math.max(scaleX, scaleY);
  } else if (fit !== "fill") {
    sx = sy = Math.min(scaleX, scaleY);
  }
  // The painted box, centred in the element box (object-position 50% 50%).
  const paintedX = rect.left + (rect.width - natural.w * sx) / 2;
  const paintedY = rect.top + (rect.height - natural.h * sy) / 2;
  const nx = Math.min(Math.max(Math.floor((x - paintedX) / sx), 0), natural.w - 1);
  const ny = Math.min(Math.max(Math.floor((y - paintedY) / sy), 0), natural.h - 1);

  scratch ??= document.createElement("canvas");
  scratch.width = 1;
  scratch.height = 1;
  const context = scratch.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  try {
    context.clearRect(0, 0, 1, 1);
    context.drawImage(image, nx, ny, 1, 1, 0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  } catch {
    // SecurityError: a cross-origin image taints the canvas and the pixels are
    // unreadable for good. Drop the whole scratch canvas — a tainted one stays
    // tainted — and report no signal.
    scratch = null;
    return null;
  }
}

/**
 * The flattened colour behind `root` at one viewport point, or null when this
 * point yields no signal.
 *
 * Walks the hit-test stack front to back, skipping `root` and everything
 * inside it (its ancestors are NOT skipped — the page background is exactly
 * what is being looked for), compositing translucent layers onto each other
 * until an opaque one closes the stack.
 */
/**
 * One flat colour standing in for a CSS gradient, or null when the value is
 * not a gradient whose colours this code can read.
 *
 * Gradients used to be a hard stop, on the reasoning that guessing past one
 * reports a colour the user cannot see. That is true of an OPAQUE gradient and
 * false of the case that actually occurs: a scrim. TopBanner lays
 * `linear-gradient(to top, rgba(0,0,0,0.2), transparent)` over its photograph,
 * and refusing to read it meant refusing to read the photograph underneath —
 * so a navigation bar over an image hero got no signal at all and fell back to
 * whatever it had been told (RV-017). The user can see straight through a 20%
 * scrim; pretending otherwise was the less accurate answer, not the safer one.
 *
 * The stand-in is the mean of the stops, alpha included, and it is an
 * approximation on purpose — this whole module is one (`sampleBackdropLightness`
 * says so). A gradient running dark-to-light averages to its midpoint, which
 * is the right answer for a bar spanning it and a wrong-by-half answer for a
 * bar sitting at one end. That error is bounded by the hysteresis band and is
 * smaller than the error of returning nothing.
 *
 * A `url()` stays a hard stop: there is no colour to average, and the bitmap
 * is not reachable synchronously the way a decoded `<img>` is.
 */
function gradientLayer(backgroundImage: string): Rgba | null {
  // Multiple layers are comma-separated and any one of them being an image
  // means the stack cannot be read; test the whole declaration.
  if (backgroundImage.includes("url(")) return null;
  if (!backgroundImage.includes("gradient(")) return null;
  const stops = backgroundImage.match(/rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}\b/g);
  if (!stops || stops.length === 0) return null;
  const parsed: Rgba[] = [];
  for (const stop of stops) {
    const color = parseColor(stop);
    // A stop this code cannot parse (a colour keyword, `currentColor`, a
    // colour space it does not know) makes the whole average a guess.
    if (!color) return null;
    parsed.push(color);
  }
  const mean = (pick: (color: Rgba) => number) =>
    parsed.reduce((total, color) => total + pick(color), 0) / parsed.length;
  return { r: mean((c) => c.r), g: mean((c) => c.g), b: mean((c) => c.b), a: mean((c) => c.a) };
}

function backdropColorAt(x: number, y: number, root: Element): Rgba | null {
  const layers: Rgba[] = [];
  for (const element of document.elementsFromPoint(x, y)) {
    if (root.contains(element)) continue;
    if (element instanceof HTMLImageElement) {
      const pixel = imageColorAt(element, x, y);
      if (!pixel) return null;
      layers.push(pixel);
      if (pixel.a >= 1) return flatten(layers);
      continue;
    }
    const style = getComputedStyle(element);
    // A background image stops the walk unless its colours can be read. An
    // empty string counts as "none": not every engine resolves the initial
    // value to a keyword, and treating "" as an image would report no signal
    // everywhere.
    if (style.backgroundImage && style.backgroundImage !== "none") {
      const painted = gradientLayer(style.backgroundImage);
      // A url() — still unreadable, still a hard stop.
      if (!painted) return null;
      if (painted.a === 0) continue;
      layers.push(painted);
      if (painted.a >= 1) return flatten(layers);
      continue;
    }
    const color = parseColor(style.backgroundColor);
    if (!color || color.a === 0) continue;
    layers.push(color);
    if (color.a >= 1) return flatten(layers);
  }
  return null;
}

/**
 * One lightness for the whole surface, or null when nothing could be read.
 *
 * The mean is taken in L* rather than in luminance: averaging luminance lets a
 * single blown-out highlight drag the whole bar into light mode, which is the
 * failure a perceptual average avoids for free.
 */
export function sampleBackdropLightness(root: HTMLElement): number | null {
  if (typeof document === "undefined" || typeof document.elementsFromPoint !== "function") {
    return null;
  }
  const rect = root.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const y = rect.top + rect.height / 2;
  const readings: number[] = [];
  for (const fraction of BACKDROP_SAMPLE_POINTS) {
    const color = backdropColorAt(rect.left + rect.width * fraction, y, root);
    if (color) readings.push(toLightness(relativeLuminance(color)));
  }
  if (readings.length === 0) return null;
  return readings.reduce((total, value) => total + value, 0) / readings.length;
}

export interface UseBackdropSchemeOptions {
  /**
   * The scheme the caller declared. The floor: returned unchanged while the
   * hook is off, and returned again the moment a sample fails.
   */
  declared: BackdropScheme;
  /** Off by default — sampling is opt-in, per surface. */
  enabled?: boolean;
  /** Fired when the resolved scheme changes, never on the first commit. */
  onChange?: (scheme: BackdropScheme) => void;
}

/**
 * The declared scheme, overridden by the backdrop when sampling is on and the
 * backdrop can be read.
 *
 * Throttled to one sample per animation frame, driven by capture-phase scroll
 * (so a scroll in ANY container counts, not only the window) and by resize. A
 * scroll event per sample would run the hit-test walk dozens of times per
 * frame for a result that can only be painted once.
 *
 * Degrades to `declared`, in every one of these cases, rather than holding a
 * stale or undecided value:
 *  - `enabled` false, or SSR / no window;
 *  - `prefers-reduced-motion`, because an ink that changes under a scroll is a
 *    change the user asked not to be given;
 *  - a cross-origin image, a gradient backdrop, a zero-size surface, or any
 *    other read that produced no number.
 *
 * The DOM reading lives here and not in a component on purpose (hard
 * constraint 7): a component consumes the resolved value and renders nothing
 * it did not already render.
 */
export function useBackdropScheme(
  ref: { current: HTMLElement | null },
  { declared, enabled = false, onChange }: UseBackdropSchemeOptions,
): BackdropScheme {
  const [sampled, setSampled] = useState<BackdropScheme | null>(null);
  const resolved = enabled ? (sampled ?? declared) : declared;

  // The frame callback needs the value currently on screen (for the hysteresis
  // comparison) without re-subscribing every time it changes, and onChange must
  // not restart the listeners when a caller passes an inline closure.
  const latest = useRef({ resolved, onChange });
  latest.current = { resolved, onChange };

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      setSampled(null);
      return;
    }
    if (prefersReducedMotion()) {
      setSampled(null);
      return;
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      const element = ref.current;
      if (!element) return;
      const lightness = sampleBackdropLightness(element);
      setSampled(
        lightness === null ? null : schemeForLightness(lightness, latest.current.resolved),
      );
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };
    schedule();
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, [enabled, ref]);

  const reported = useRef<BackdropScheme | null>(null);
  useEffect(() => {
    if (reported.current !== null && reported.current !== resolved) {
      latest.current.onChange?.(resolved);
    }
    reported.current = resolved;
  }, [resolved]);

  return resolved;
}
