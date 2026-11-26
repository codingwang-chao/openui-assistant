import { useEffect, useRef, useState, type RefObject } from "react"
import { useMotionValue, type MotionValue } from "framer-motion"

/**
 * The overlay scroll indicator's behaviour, split from its look (scroll-bar.tsx).
 *
 * HarmonyOS hides the native scrollbar app-wide (base.css) and shows a thin
 * overlay thumb that appears while the content scrolls and fades out once it
 * rests — a behaviour the platform's `ScrollBar` has natively and the web has
 * no free equivalent for. This hook is that behaviour: it watches a scroll
 * container and reports the thumb's height, its offset down the track, and
 * whether it should be shown.
 *
 * Motion boundary (hard-constraint 9). The thumb's position follows the finger,
 * so `thumbY` is a framer-motion MotionValue written on every scroll tick — the
 * transform never goes through React state and never re-renders the component.
 * `thumbHeight` is a MotionValue too, but written only when the geometry
 * actually changes (a resize, or content growing), not per frame — a height is
 * a layout property and writing it every tick would relayout on every pixel of
 * scroll. Only `visible` is React state, and it is discrete: it flips true on
 * the first tick of a scroll and false once the finger has rested past the idle
 * window, so the fade is a CSS transition on the component, not an animated
 * MotionValue. There is no reduced-motion branch here — the fade's duration is
 * multiplied by `--motion-scale`, which reduced motion zeroes, so the thumb
 * simply snaps instead of fading with no JS involved.
 *
 * Under jsdom (and before first paint) a container reports scrollHeight and
 * clientHeight of 0, so `scrollable` is false and scroll-bar.tsx renders
 * nothing — the real behaviour is covered by the Playwright CT in a browser
 * that actually lays the container out and scrolls it.
 */

/** The thumb never shrinks below this, however long the content — a tiny stub is unusable (V2-scrollbar method b). */
export const MIN_THUMB_HEIGHT = 24

/** Milliseconds of rest after the last scroll tick before the thumb fades out. */
export const IDLE_HIDE_DELAY = 700

export interface ThumbGeometry {
  /** False when the content does not overflow — the indicator is not rendered. */
  scrollable: boolean
  /** The thumb's height in pixels: the track height times the visible fraction, floored. */
  height: number
  /** The thumb's offset from the top of the track in pixels. */
  y: number
}

/**
 * The thumb's height and offset for one scroll position — pure, so the mapping
 * is unit-testable without a DOM or a MotionValue. The height is the track
 * height (the visible height) times what fraction of the content is on screen,
 * never below `minThumb` and never taller than the track; the offset maps the
 * scroll progress (0..1) across the leftover track room.
 */
export function thumbGeometry(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
  minThumb = MIN_THUMB_HEIGHT,
): ThumbGeometry {
  const maxScroll = scrollHeight - clientHeight
  // A sub-pixel overflow is rounding noise, not a scroll — treat it as not scrollable.
  if (maxScroll <= 1 || clientHeight <= 0) return { scrollable: false, height: 0, y: 0 }

  const trackHeight = clientHeight
  const visibleFraction = clientHeight / scrollHeight
  const height = Math.min(trackHeight, Math.max(minThumb, Math.round(trackHeight * visibleFraction)))
  const progress = Math.max(0, Math.min(1, scrollTop / maxScroll))
  const y = progress * (trackHeight - height)
  return { scrollable: true, height, y }
}

export interface ScrollIndicator {
  /** The thumb height, a MotionValue so a resize never re-renders the component. */
  thumbHeight: MotionValue<number>
  /**
   * The thumb's translateY, written on every scroll tick (transform only). It is
   * scrollTop (which re-pins the absolute thumb to the viewport) plus the offset
   * down the visible track.
   */
  thumbY: MotionValue<number>
  /** Whether the thumb is shown right now — true while scrolling, false after the idle window. */
  visible: boolean
  /** False when the content does not overflow; the caller renders nothing. */
  scrollable: boolean
}

/**
 * Wire the overlay thumb to a scroll container.
 *
 * The passive `scroll` listener recomputes the geometry each tick and writes the
 * MotionValues; a ResizeObserver (guarded — jsdom has none) catches the
 * container being resized, e.g. by the software keyboard. The scroll tick also
 * re-reads scrollHeight so lazily grown content is picked up without a second
 * observer, and the height MotionValue is written only when it changes so a
 * plain scroll stays transform-only.
 */
export function useScrollIndicator(containerRef: RefObject<HTMLElement | null>): ScrollIndicator {
  const thumbHeight = useMotionValue(0)
  const thumbY = useMotionValue(0)
  const [visible, setVisible] = useState(false)
  const [scrollable, setScrollable] = useState(false)
  const lastHeight = useRef(0)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    let idle: ReturnType<typeof setTimeout> | undefined

    const sync = (fromScroll: boolean) => {
      const geometry = thumbGeometry(element.scrollTop, element.scrollHeight, element.clientHeight)
      setScrollable(geometry.scrollable)
      if (!geometry.scrollable) return
      // Height is a layout property: only write it when it actually changes, so
      // a plain scroll moves the transform and nothing relayouts.
      if (geometry.height !== lastHeight.current) {
        thumbHeight.set(geometry.height)
        lastHeight.current = geometry.height
      }
      // The indicator is an absolute child of the scroll container, so it scrolls
      // away with the content (this is exactly what position: sticky was invented
      // to solve). Translating it back down by scrollTop re-pins it to the
      // viewport; geometry.y then places it along the visible track.
      thumbY.set(element.scrollTop + geometry.y)
      if (fromScroll) {
        setVisible(true)
        if (idle) clearTimeout(idle)
        idle = setTimeout(() => setVisible(false), IDLE_HIDE_DELAY)
      }
    }

    const onScroll = () => sync(true)

    sync(false)
    element.addEventListener("scroll", onScroll, { passive: true })

    let observer: ResizeObserver | undefined
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => sync(false))
      observer.observe(element)
    }

    return () => {
      element.removeEventListener("scroll", onScroll)
      observer?.disconnect()
      if (idle) clearTimeout(idle)
    }
  }, [containerRef, thumbHeight, thumbY])

  return { thumbHeight, thumbY, visible, scrollable }
}
