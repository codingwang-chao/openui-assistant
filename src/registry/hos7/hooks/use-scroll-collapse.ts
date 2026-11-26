import {
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion"
import { useEffect, useRef, type RefObject } from "react"

import { useAppShellScroll } from "../ui/app-shell"

/**
 * Large-title docking, driven by the shell's scroll offset.
 *
 * navigation-bar renders a large title over its compact row, and as the content
 * scrolls that title travels up into the row, shrinking to the compact size on
 * the way, and stops when it arrives. It follows the finger the whole way —
 * The design description is that the title slides up with the content and stops
 * once it lines up with the icons on the right.
 *
 * It was a BOOLEAN until 2026-08-03: collapsed past 56px of scroll, expanded
 * again below 24, with a hysteresis band between them so that a finger resting
 * on the threshold could not make it flicker. That band is the tell — a value
 * that can flicker is a value that jumps, and this one is meant to travel. The
 * band goes with the boolean.
 *
 * What comes back is a MotionValue rather than React state: this maps a finger
 * to a transform, and lifting it into state would re-render the bar on every
 * scroll tick (hard-constraint 9). Nothing in this path calls setState.
 *
 * Rendered with no AppShell above it, useAppShellScroll returns null and the
 * progress stays 0 — the bar simply stays expanded. There is no `collapsible`
 * prop: the large title docks when it has a scroll to follow and not otherwise.
 */

/**
 * How far the bar travels, in pixels of scroll, from its full height to its
 * docked one.
 *
 * 81 = 173 − 92, the two content heights in the design export. (Its 205 / 124
 * are MASK heights, 32 taller than the bar in every one of its sixteen
 * variants.) It is also exactly the height of the large-title block itself,
 * which is the same number reached from the other side.
 *
 * An earlier draft used 96 = 192 − 96. Those are the reproduction's heights,
 * and the reproduction is not the design source.
 */
export const NAVIGATION_BAR_DOCK_TRAVEL = 81

export interface UseScrollDockParameters {
  /**
   * Dock only while there is a large title to dock. Off, the hook stays
   * subscribed (rules of hooks) and reports 0, so the bar stays expanded.
   */
  enabled?: boolean
  /** Override the travel; defaults to navigation-bar's 81px. */
  travel?: number
}

/**
 * Docking progress as a MotionValue<number>, 0 fully expanded to 1 docked.
 *
 * Clamped at both ends: a rubber-band overscroll must not carry the title past
 * its dock, and a negative offset must not push it back below where it starts.
 */
export function useScrollDock({
  enabled = true,
  travel = NAVIGATION_BAR_DOCK_TRAVEL,
}: UseScrollDockParameters = {}): MotionValue<number> {
  const scroll = useAppShellScroll()
  // Subscribed unconditionally — `scroll ?? fallback` keeps the hook call count
  // stable whether or not an AppShell is above it.
  const fallback = useMotionValue(0)
  return useTransform(scroll ?? fallback, (offset) =>
    enabled && travel > 0 ? Math.min(Math.max(offset, 0), travel) / travel : 0,
  )
}

/**
 * The docked progress as a plain number, for the one thing a MotionValue cannot
 * express: whether the bar should carry `data-collapsed`. Pure, so the boundary
 * is testable without a DOM.
 */
export function isDocked(progress: number): boolean {
  return progress >= 1
}

/**
 * The custom property that carries the dock's released height from the bar to
 * the content region. Both sides spell it as a literal (like
 * --navigation-bar-overlay-inset and every other slot-to-sibling variable in
 * app-shell): importing it from here would make app-shell import this file,
 * which already imports app-shell for the scroll context — a cycle that works
 * under ESM until the day it doesn't.
 *
 * Set on the SHELL ROOT, not the bar: custom properties inherit downwards, and
 * the content region is the bar's sibling, not its descendant.
 */
const DOCK_RELEASE_PROPERTY = "--navigation-bar-dock-release"

export interface UsePublishDockReleaseParameters {
  /**
   * Publish only while docking can change the shell's layout. A docked bar in
   * the header slot releases layout height as it docks; a floating bar overlays
   * the content and releases nothing, so publishing there would add scrollable
   * extent to a viewport that never grew — content that stops following the
   * finger for the first 81px. Off, the hook stays called (rules of hooks) and
   * writes nothing.
   */
  enabled?: boolean
  /** Override the released height; defaults to navigation-bar's 81px. */
  travel?: number
}

/**
 * Publish the height the bar has released by docking, as the custom property
 * the content region returns to its scrollable extent (#132).
 *
 * The loop this closes: the docked bar is a flex SIBLING of the scroll
 * container, so docking really shrinks the header and really grows the content
 * viewport by the same 81px. On a page that overflows by less than that, the
 * growth eats the overflow — scroll 20 of a 27px overflow and only 7 can
 * scroll, the browser clamps scrollTop back under the new maximum, the bar
 * re-expands, the overflow returns, and the page oscillates: a bar that
 * flickers and a page that can and cannot scroll at the same time.
 *
 * The fix is the loop's own arithmetic turned around: give the scrollable
 * extent back what the viewport took. The content region pads its top by
 * exactly the released height (AppShellContent consumes this property), so
 * scrollHeight grows by 81×progress while clientHeight grows by the same
 * 81×progress and the extent — scrollHeight − clientHeight — never changes.
 * The clamp has nothing to feed on, and a short page scrolls to its own end
 * however far short of the travel that end is.
 *
 * The compensation is invisible by construction, not by luck: at scrollTop s
 * the released height is exactly s (while docking lasts), so the padding sits
 * at [0, s) of the content flow and the viewport starts at s — the region the
 * pad occupies has already scrolled out of view. What the user sees is the
 * first row tracking the bar's bottom edge, one pixel of scroll to one pixel
 * of travel, which is the arrangement the device has (iOS large titles) and is
 * what "follows the finger" meant all along. Before this, the header shrank
 * AND the content scrolled, so the first row left at twice the finger's rate
 * during docking.
 *
 * Like everything else in the dock path this is a MotionValue writing a style,
 * never setState: the property write rides the scroll event, no React render
 * happens (hard-constraint 9).
 */
export function usePublishDockRelease(
  bar: RefObject<HTMLElement | null>,
  progress: MotionValue<number>,
  { enabled = true, travel = NAVIGATION_BAR_DOCK_TRAVEL }: UsePublishDockReleaseParameters = {},
): void {
  // Resolved once per mount rather than per change: closest() on every scroll
  // tick would walk the tree as often as the transform runs.
  const rootRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (!enabled) return
    const root = bar.current?.closest("[data-slot=app-shell]")
    if (!(root instanceof HTMLElement)) return
    rootRef.current = root
    return () => {
      root.style.removeProperty(DOCK_RELEASE_PROPERTY)
      rootRef.current = null
    }
  }, [enabled, bar])
  useMotionValueEvent(progress, "change", (value) => {
    const root = rootRef.current
    if (!root) return
    root.style.setProperty(DOCK_RELEASE_PROPERTY, `${Math.min(Math.max(value, 0), 1) * travel}px`)
  })
}
