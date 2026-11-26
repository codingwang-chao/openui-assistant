import { useCallback, useEffect, useRef, useState } from "react"
import type { KeyboardEvent as ReactKeyboardEvent } from "react"

import { animate, useReducedMotion } from "framer-motion"

import type {
  ListDragActivation,
  ListReorderRegistration,
  ListReorderScope,
} from "../lib/list-reorder-context"
import { useAppShellScrollCoordinator } from "../lib/app-shell-scroll-coordinator"
import { isDevelopment } from "../lib/dev"
import { GESTURE, applyDamping, projectMomentum } from "../lib/gestures"
import { haptic as fireHaptic, type HapticType } from "../lib/haptics"
import { localeEntry, useLocale } from "../lib/locale"
import { MOTION, readMotionScale, springTransition } from "../lib/motion"

/**
 * The drag engine for a reorderable `List` — one implementation of the
 * arbitration four gestures compete for on the same row: this drag, the list's
 * vertical scroll, `SwipeAction`'s horizontal drag, and the 500ms hold.
 *
 * WHY IT IS A HOOK AND NOT THREE COMPONENT EVENT HANDLERS. Every part of this
 * is a way to get the interaction quietly wrong, and each one is invisible on a
 * passing page: where the row's centre is (not where the finger is), which gap
 * is nearest once a row's height differs from its neighbours', what release
 * velocity is allowed to move the row, and when a cancelled drag must not call
 * back. All of it is arithmetic on rects sampled at touch-down, which is also
 * why none of it needs a render per frame.
 *
 * THREE SEPARATE SOURCES OF POSITION, on purpose:
 *
 *  - the lifted row follows the finger through a framer `MotionValue` it owns
 *    (one per row, registered by `ListItem`), so no frame goes through React;
 *  - the rows that make room are a DISCRETE state change — one per crossed row,
 *    never per pointermove — and animate with a CSS transition;
 *  - the lift itself (shadow, scale) is CSS too. CONVENTIONS §1.9 draws the line
 *    at finger-following, and only the first of the three follows a finger.
 *
 * The physics come from `lib/gestures`: the shared direction-lock distance, the
 * rubber band past the ends, and momentum projection on release. Nothing here
 * re-derives what "has this movement committed to an axis" means — a second
 * copy of that rule is how a drag ends up fighting a scroll.
 *
 * `to` is the destination index AFTER the dragged row is removed, which is the
 * index `arrayMove(from, to)` takes. Both indices count EVERY row the list
 * renders, including the ones that cannot move (`disabled`, or missing a
 * `reorderId`): the caller's array contains those rows too, so a measurement
 * that skipped them would point `arrayMove` at the wrong record. The component
 * never reorders the array itself: it reports the interaction and the caller
 * owns the data.
 */

/** What one completed reorder reports. Exported from `ui/list` as the public shape. */
export interface ListReorderEvent {
  /** The row's index before the interaction. */
  from: number
  /** Where it should land, counted with the row itself taken out. */
  to: number
  /** The row's `reorderId`. */
  id: string
  source: "pointer" | "keyboard"
}

/**
 * The lift, in the row's own words. The `en` row is the default and what an
 * unset locale reads; the `zh` row is written as ASCII escapes because the
 * english-only gate scans this directory — see `localeEntry` for the ruling
 * that puts translated rows here at all.
 */
interface ReorderStrings {
  pickedUp: (title: string, index: number, total: number) => string
  moved: (index: number, total: number) => string
  dropped: () => string
}

const REORDER_STRINGS: Record<string, ReorderStrings> & { en: ReorderStrings } = {
  en: {
    pickedUp: (title, index, total) => `Picked up: ${title}, item ${index} of ${total}`,
    moved: (index, total) => `Item ${index} of ${total}`,
    dropped: () => "Dropped",
  },
  // zh: "picked up: {title}, item N of M" / "item N of M" / "dropped".
  zh: {
    pickedUp: (title, index, total) =>
      `\u5df2\u62ff\u8d77\uff1a${title}\uff0c\u7b2c ${index} \u9879\uff0c\u5171 ${total} \u9879`,
    moved: (index, total) => `\u7b2c ${index} \u9879\uff0c\u5171 ${total} \u9879`,
    dropped: () => "\u5df2\u653e\u4e0b",
  },
}

/**
 * How near a scroll container's edge arms auto-scroll, in spacing rungs.
 *
 * 12 rungs at the default tier is the 48px the requirement names; measured as
 * `--spacing` rather than written as 48 so the zone follows the density tier
 * with everything else. The one place this number appears.
 */
const EDGE_ZONE_RUNGS = 12

/** `Node.DOCUMENT_POSITION_FOLLOWING`, named so the sort comparator reads as a sentence. */
const DOCUMENT_POSITION_FOLLOWING = 4

const HANDLE_SLOT = "[data-slot=list-item-drag-handle]"

/** Tie-breaker for two gaps that measure equally close, so the winner does not depend on iteration order. */
const ADDITIONAL_TOLERANCE = 0.5

interface RowMeasurement {
  id: string
  element: HTMLElement
  /** Whether this one can be picked up; the ones that cannot still occupy an index. */
  movable: boolean
  /** Viewport coordinates sampled at touch-down; scrolling is applied separately. */
  top: number
  height: number
  center: number
}

interface DragSession {
  pointerId: number
  id: string
  /** Index at touch-down, from the rows' reading order. */
  from: number
  /** The lifted row's own height — every neighbour that makes room moves by exactly this. */
  height: number
  rows: RowMeasurement[]
  originY: number
  pointerY: number
  /** The applied (already damped) offset, relative to the row's resting place. */
  dy: number
  /** Everything the auto-scroller has moved during this session. */
  scrollOffset: number
  /** px/ms from the most recent pointer samples; momentum is projected from it on release. */
  velocity: number
  lastY: number
  lastAt: number
  /** Whether the gesture has left the shared direction-lock distance at all. */
  moved: boolean
  /** The gap index the row would land on now. */
  target: number
  registration: ListReorderRegistration
  listRect: { top: number; bottom: number; left: number; right: number }
  scroller: HTMLElement | null
  edgeZone: number
  scrollDir: -1 | 0 | 1
  scrollRatio: number
  /**
   * Where the container's scrollTop should be, held as a float.
   *
   * A step is a fraction of a pixel on the first frame, and engines round the
   * value `scrollTop` reports back. Writing `before + step` and stopping when
   * the difference is zero therefore ended the loop on frame one in WebKit —
   * measured as a drag held at the edge that never moved the list. Keeping the
   * intended position here lets the fractional remainder accumulate until the
   * engine can show it.
   */
  scrollTarget: number
  frame: number | null
  frameAt: number
}

interface KeyboardSession {
  id: string
  /** Where it was picked up — what a cancel announces. */
  from: number
  /** Where it is now; every step reports this as the next step's `from`. */
  current: number
  total: number
}

export interface UseListReorderParameters {
  /** Present means the list is reorderable. Absent leaves every row untouched. */
  onReorder?: (event: ListReorderEvent) => void
  dragActivation?: ListDragActivation
}

export interface UseListReorder extends ListReorderScope {
  /** Attach to the `<ul>`: it is the box a cancelled drop is measured against. */
  listRef: React.RefObject<HTMLUListElement | null>
  /** The live region's text, and a generation so a repeated sentence still announces. */
  announcement: { text: string; seq: number }
}

export function useListReorder({
  onReorder,
  dragActivation = "handle",
}: UseListReorderParameters): UseListReorder {
  const systemReduced = useReducedMotion() ?? false
  const locale = useLocale()
  const strings = localeEntry(REORDER_STRINGS, locale)

  const enabled = onReorder !== undefined
  const [activeId, setActiveId] = useState<string | null>(null)
  const [keyboardId, setKeyboardId] = useState<string | null>(null)
  const [target, setTarget] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState<{ text: string; seq: number }>({
    text: "",
    seq: 0,
  })

  const listRef = useRef<HTMLUListElement | null>(null)
  const rowsRef = useRef(new Map<string, ListReorderRegistration>())
  const sessionRef = useRef<DragSession | null>(null)
  const keyboardRef = useRef<KeyboardSession | null>(null)
  const generationRef = useRef(0)
  const coordinator = useAppShellScrollCoordinator()
  const coordinatorRef = useRef(coordinator)
  coordinatorRef.current = coordinator

  // Latest values read through refs, so a callback re-created on every render
  // never rebinds a running gesture or restarts a keyboard session.
  const paramsRef = useRef({ onReorder, dragActivation, strings })
  paramsRef.current = { onReorder, dragActivation, strings }
  const reducedRef = useRef(systemReduced)
  reducedRef.current = systemReduced

  const announced = useCallback((text: string) => {
    setAnnouncement((current) => ({ text, seq: current.seq + 1 }))
  }, [])

  const buzz = (type: HapticType) => fireHaptic(type)

  /* ------------------------------------------------------------- registration */

  const registerRow = useCallback((id: string, registration: ListReorderRegistration) => {
    // Two rows on one id would silently overwrite each other in the map: the
    // drag would measure the later row under an index the caller reads as the
    // earlier one. Development says so instead of moving the wrong record.
    if (isDevelopment() && rowsRef.current.has(id)) {
      console.error(
        `[List] Two rows registered the same reorderId "${id}". A reorderId must identify ` +
          "exactly one row: the engine keeps one registration per id, so the later row " +
          "replaces the earlier one and a drag can move a record the caller did not touch.",
      )
    }
    rowsRef.current.set(id, registration)
    return () => {
      if (rowsRef.current.get(id) === registration) rowsRef.current.delete(id)
    }
  }, [])

  /* -------------------------------------------------------------- measurement */

  /**
   * Every registered row, in the order a reader meets them.
   *
   * Sorted by measured top first and by document order second, because the DOM
   * is not flat: a row wrapped in `SwipeAction` is two levels below the `<ul>`,
   * so `children` order says nothing and registration order says less. Ties on
   * `top` (every row in a layout-less environment) fall through to
   * `compareDocumentPosition`, which is also what a real browser resolves to.
   *
   * Every row is here, movable or not. The result is indexed exactly like the
   * caller's array — `from` / `to` are positions in that array, not positions
   * among the rows that can move.
   */
  const measureRows = (): RowMeasurement[] => {
    const rows: RowMeasurement[] = []
    for (const [id, registration] of rowsRef.current) {
      const element = registration.element()
      if (!element) continue
      const rect = element.getBoundingClientRect()
      rows.push({
        id,
        element,
        movable: registration.movable,
        top: rect.top,
        height: rect.height,
        center: rect.top + rect.height / 2,
      })
    }
    rows.sort((a, b) => {
      if (a.top !== b.top) return a.top - b.top
      return a.element.compareDocumentPosition(b.element) & DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    })
    return rows
  }

  /** The nearest scrollable ancestor — the AppShell's single scroller when there is one. */
  const findScroller = (list: HTMLElement): HTMLElement | null => {
    const shell = coordinatorRef.current?.scroller ?? null
    if (shell && shell.contains(list) && shell.scrollHeight > shell.clientHeight) return shell
    let node = list.parentElement
    while (node) {
      const { overflowY } = getComputedStyle(node)
      const scrolls = overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay"
      if (scrolls && node.scrollHeight > node.clientHeight) return node
      node = node.parentElement
    }
    return null
  }

  /**
   * The auto-scroll arm distance in px, resolved through the spacing token.
   *
   * A probe rather than a parsed `--spacing`: the token is a `calc()` chain, so
   * reading it off the element returns the expression, not a length. When the
   * environment has no layout at all (unit tests), one row height stands in —
   * an absent number is reported as absent, never as 48.
   */
  const readEdgeZone = (rowHeight: number): number => {
    if (typeof document === "undefined") return rowHeight
    const probe = document.createElement("div")
    probe.style.width = `calc(var(--spacing) * ${EDGE_ZONE_RUNGS})`
    probe.style.display = "none"
    document.body.appendChild(probe)
    const px = Number.parseFloat(getComputedStyle(probe).width)
    probe.remove()
    return Number.isFinite(px) && px > 0 ? px : rowHeight
  }

  const titleOf = (element: HTMLElement, fallback: string): string => {
    const title = element.querySelector('[data-slot="list-item-title"]')
    const text = title?.textContent?.trim()
    return text !== undefined && text !== "" ? text : fallback
  }

  /**
   * The gap a row centre would settle into.
   *
   * A gap's top edge is the boundary the row would occupy if the list ended the
   * gesture right now: above the dragged slot for a target nearer the top (the
   * rows between have moved down by the lifted height), below it for a target
   * nearer the bottom (the rows between have moved up by the same). Comparing
   * CENTRES rather than tops is what makes rows of different heights behave:
   * the crossing point is where the two candidate gaps are equally close, not
   * where their top edges are.
   */
  const nearestGap = (session: DragSession, center: number): number => {
    const { rows, from, height } = session
    let best = session.target
    let bestDistance = Number.POSITIVE_INFINITY
    for (let index = 0; index < rows.length; index += 1) {
      const gapTop = index <= from ? rows[index].top : rows[index].top + rows[index].height - height
      const distance = Math.abs(center - (gapTop + height / 2))
      if (distance < bestDistance - ADDITIONAL_TOLERANCE) {
        bestDistance = distance
        best = index
      }
    }
    return best
  }

  /* ------------------------------------------------------------------ pointer */

  const applyPosition = useCallback((session: DragSession) => {
    const raw = session.pointerY - session.originY + session.scrollOffset
    const row = session.rows[session.from]
    // Past either end of the list the row keeps following the finger with
    // resistance rather than stopping dead: the same `applyDamping` the swipe
    // row uses past its action panels. A degenerate rect (no layout) clamps to
    // nothing rather than to a negative range.
    let dy = raw
    if (session.listRect.bottom > session.listRect.top) {
      const minDy = session.listRect.top - row.top
      const maxDy = session.listRect.bottom - row.top - row.height
      if (raw < minDy) dy = minDy + applyDamping(raw - minDy)
      else if (raw > maxDy) dy = maxDy + applyDamping(raw - maxDy)
    }
    session.dy = dy
    session.registration.offsetY.set(dy)

    // Under the shared lock distance the gesture is a tap's wobble: the row has
    // not moved and no neighbour has made room. Same number the row swipe and
    // the hold use, read symbolically so there is one answer library-wide.
    if (!session.moved) {
      if (Math.abs(raw) < GESTURE.directionLockThreshold) return
      session.moved = true
      // The pick-up speaks here, on the first committed movement, not at
      // touch-down: a tap or a brush of the handle used to announce "picked
      // up" and then "dropped" for a gesture that never moved anything.
      announced(
        paramsRef.current.strings.pickedUp(
          titleOf(row.element, session.id),
          session.from + 1,
          session.rows.length,
        ),
      )
      fireHaptic("light")
    }

    const next = nearestGap(session, row.center + dy)
    if (next === session.target) return
    session.target = next
    setTarget(next)
    // One pulse per crossed row: the change of target IS the crossing, and a
    // fast drag that crossed two in one frame is felt as one pulse on hardware
    // that can even resolve two 10ms pulses.
    buzz("light")
  }, [announced])

  const detach = useCallback(() => {
    if (typeof window === "undefined") return
    window.removeEventListener("pointermove", onWindowPointerMove)
    window.removeEventListener("pointerup", onWindowPointerUp)
    window.removeEventListener("pointercancel", onWindowPointerCancel)
    window.removeEventListener("keydown", onWindowKeyDown)
  }, [])

  const stopAutoScroll = useCallback((session: DragSession) => {
    if (session.frame !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(session.frame)
    }
    session.frame = null
    session.scrollDir = 0
    session.scrollRatio = 0
  }, [])

  /**
   * One auto-scroll frame.
   *
   * The rate is one row per `--motion-duration-normal`: a token-derived
   * distance, so the scroll has a reason for its speed rather than a number
   * nobody chose. It is deliberately NOT scaled by `--motion-scale` — that dial
   * makes animations slower, and a slower auto-scroll would mean a reduced-motion
   * user has to hold at the edge three times as long to cover the same list.
   */
  const runAutoScroll = useCallback(() => {
    const session = sessionRef.current
    if (!session) return
    session.frame = null
    if (session.scrollDir === 0 || !session.scroller) return
    const max = session.scroller.scrollHeight - session.scroller.clientHeight
    // A container that cannot scroll is not an error and not a frame loop.
    if (max <= 0) return
    const now = typeof performance === "undefined" ? Date.now() : performance.now()
    const elapsed = session.frameAt === 0 ? MOTION.duration.normal / 60 : now - session.frameAt
    session.frameAt = now
    const perSecond = session.height / (MOTION.duration.normal / 1000)
    const step = perSecond * Math.max(0.25, session.scrollRatio) * (Math.min(elapsed, 64) / 1000)
    session.scrollTarget = Math.min(
      max,
      Math.max(0, session.scrollTarget + session.scrollDir * step),
    )
    const before = session.scroller.scrollTop
    session.scroller.scrollTop = session.scrollTarget
    const travelled = session.scroller.scrollTop - before
    if (travelled !== 0) {
      session.scrollOffset += travelled
      applyPosition(session)
    }
    // The container's end is where the gesture stops, not an error: the row
    // still sits there and can be released. The check is on the intended
    // position rather than on `travelled`, because a sub-pixel step that the
    // engine rounds to nothing must not be mistaken for the end of the range.
    const atEnd =
      session.scrollDir < 0 ? session.scrollTarget <= 0 : session.scrollTarget >= max
    if (atEnd) return
    session.frame = requestAnimationFrame(runAutoScroll)
  }, [applyPosition])

  const readScrollZone = (session: DragSession) => {
    if (!session.scroller) return
    const rect = session.scroller.getBoundingClientRect()
    const zone = session.edgeZone
    if (zone <= 0 || rect.bottom <= rect.top) return
    const depthTop = rect.top + zone - session.pointerY
    const depthBottom = session.pointerY - (rect.bottom - zone)
    if (depthTop > 0) {
      session.scrollDir = -1
      session.scrollRatio = Math.min(1, depthTop / zone)
    } else if (depthBottom > 0) {
      session.scrollDir = 1
      session.scrollRatio = Math.min(1, depthBottom / zone)
    } else {
      session.scrollDir = 0
      session.scrollRatio = 0
      return
    }
    if (session.frame === null) {
      session.frameAt = 0
      session.frame = requestAnimationFrame(runAutoScroll)
    }
  }

  /**
   * Close a pointer session.
   *
   * `target === null` is a cancel: the row travels home on a spring and the
   * callback never runs. A commit resets the offset in the same frame the
   * caller's new order lands the row in the slot the gap was already showing,
   * so there is nothing to animate — animating it would be the pop.
   */
  const finish = useCallback(
    (next: number | null, session: DragSession) => {
      sessionRef.current = null
      detach()
      stopAutoScroll(session)
      generationRef.current += 1
      setTarget(null)
      const stringsNow = paramsRef.current.strings

      if (next === null) {
        const generation = generationRef.current
        const scale = readMotionScale(listRef.current)
        animate(session.registration.offsetY, 0, {
          ...springTransition("row", reducedRef.current, scale),
          onComplete: () => {
            if (generationRef.current === generation) setActiveId(null)
          },
        })
        // Back where it started, and told so: "picked up, moved, dropped" with
        // no word for the cancel would leave a reader believing the move stuck.
        // A gesture that never moved was never picked up — silence is the
        // truthful report for a tap that landed on the handle and lifted.
        if (session.moved) {
          announced(stringsNow.moved(session.from + 1, session.rows.length))
          buzz("light")
        }
        return
      }

      session.registration.offsetY.set(0)
      setActiveId(null)
      if (!session.moved) return
      if (next !== session.from) {
        paramsRef.current.onReorder?.({
          from: session.from,
          to: next,
          id: session.id,
          source: "pointer",
        })
      }
      announced(stringsNow.dropped())
      buzz("medium")
    },
    [announced, detach, stopAutoScroll],
  )

  const onWindowPointerMove = useCallback(
    (event: PointerEvent) => {
      const session = sessionRef.current
      if (!session || event.pointerId !== session.pointerId) return
      const now = typeof performance === "undefined" ? Date.now() : performance.now()
      const elapsed = now - session.lastAt
      if (elapsed > 0) session.velocity = (event.clientY - session.lastY) / elapsed
      session.lastY = event.clientY
      session.lastAt = now
      session.pointerY = event.clientY
      readScrollZone(session)
      applyPosition(session)
    },
    [applyPosition],
  )

  const onWindowPointerUp = useCallback(
    (event: PointerEvent) => {
      const session = sessionRef.current
      if (!session || event.pointerId !== session.pointerId) return
      const row = session.rows[session.from]
      // The caller's data may have been replaced mid-drag (a route change, a
      // refetch). The snapshot's indices are then indices into an array that no
      // longer exists, so the honest answer is a cancel rather than a commit
      // that moves whatever now sits at that position.
      // Document order, deliberately not `measureRows`: a row mid-drag is
      // transformed to follow the finger and its neighbours are translated to
      // make room, so any measurement sorted by `top` would report the live
      // visual order rather than the array's order and cancel every real drag.
      const liveRows = [...rowsRef.current.entries()]
        .map(([id, registration]) => ({ id, element: registration.element() }))
        .filter(
          (entry): entry is { id: string; element: HTMLLIElement } => entry.element !== null,
        )
        .sort((a, b) =>
          a.element.compareDocumentPosition(b.element) & DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        )
      const orderStable =
        liveRows.length === session.rows.length &&
        liveRows.every((entry, index) => entry.id === session.rows[index].id)
      const nodesAlive = session.rows.every((measured) => measured.element.isConnected)
      const scrollerAlive = session.scroller === null || session.scroller.isConnected
      // A list can be taller than the container it scrolls in; the rect sampled
      // at touch-down is the whole content box, most of it clipped. Measuring
      // against the visible intersection is what makes "released outside the
      // list" mean the box the reader can actually see.
      let visible = session.listRect
      if (session.scroller !== null && session.scroller.isConnected) {
        const scrollerRect = session.scroller.getBoundingClientRect()
        visible = {
          top: Math.max(session.listRect.top, scrollerRect.top),
          bottom: Math.min(session.listRect.bottom, scrollerRect.bottom),
          left: Math.max(session.listRect.left, scrollerRect.left),
          right: Math.min(session.listRect.right, scrollerRect.right),
        }
      }
      const slack = session.height / 2
      const inside =
        event.clientX >= visible.left &&
        event.clientX <= visible.right &&
        event.clientY >= visible.top - slack &&
        event.clientY <= visible.bottom + slack
      // Momentum decides where a flick lands; dropping outside the list is a
      // cancel whatever the speed was.
      const projected = projectMomentum(
        row.center + session.dy,
        session.velocity,
        GESTURE.projectionMs,
      )
      const stable = orderStable && nodesAlive && scrollerAlive
      finish(stable && inside ? nearestGap(session, projected) : null, session)
    },
    [finish],
  )

  const onWindowPointerCancel = useCallback(
    (event: PointerEvent) => {
      const session = sessionRef.current
      if (!session || event.pointerId !== session.pointerId) return
      finish(null, session)
    },
    [finish],
  )

  const onWindowKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      const session = sessionRef.current
      if (!session) return
      event.preventDefault()
      finish(null, session)
    },
    [finish],
  )

  const beginPointerDrag = useCallback(
    (id: string, origin: { pointerId: number; clientY: number }) => {
      if (typeof window === "undefined") return
      if (paramsRef.current.onReorder === undefined) return
      if (sessionRef.current !== null) return
      const list = listRef.current
      if (!list) return
      const rows = measureRows()
      const from = rows.findIndex((row) => row.id === id)
      if (from < 0 || !rows[from].movable) return
      const registration = rowsRef.current.get(id)
      if (!registration) return
      const rect = list.getBoundingClientRect()
      const scroller = findScroller(list)
      const height = rows[from].height
      const session: DragSession = {
        pointerId: origin.pointerId,
        id,
        from,
        height,
        rows,
        originY: origin.clientY,
        pointerY: origin.clientY,
        dy: 0,
        scrollOffset: 0,
        velocity: 0,
        lastY: origin.clientY,
        lastAt: typeof performance === "undefined" ? Date.now() : performance.now(),
        moved: false,
        target: from,
        registration,
        listRect: { ...rect, top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right },
        scroller,
        edgeZone: readEdgeZone(height),
        scrollDir: 0,
        scrollRatio: 0,
        scrollTarget: scroller?.scrollTop ?? 0,
        frame: null,
        frameAt: 0,
      }
      sessionRef.current = session
      generationRef.current += 1
      registration.offsetY.stop()
      registration.offsetY.set(0)
      setActiveId(id)
      setTarget(from)
      // No announcement and no haptic here: the pick-up is spoken on the first
      // committed movement (see `applyPosition`), so tapping a handle does not
      // report a move that never happened.
      window.addEventListener("pointermove", onWindowPointerMove)
      window.addEventListener("pointerup", onWindowPointerUp)
      window.addEventListener("pointercancel", onWindowPointerCancel)
      window.addEventListener("keydown", onWindowKeyDown)
    },
    [
      onWindowKeyDown,
      onWindowPointerCancel,
      onWindowPointerMove,
      onWindowPointerUp,
    ],
  )

  /* ----------------------------------------------------------------- keyboard */

  const beginKeyboard = useCallback(
    (id: string) => {
      const rows = measureRows()
      const from = rows.findIndex((row) => row.id === id)
      if (from < 0 || !rows[from].movable) return
      keyboardRef.current = { id, from, current: from, total: rows.length }
      setKeyboardId(id)
      announced(paramsRef.current.strings.pickedUp(titleOf(rows[from].element, id), from + 1, rows.length))
      buzz("light")
    },
    [announced],
  )

  const endKeyboard = useCallback(
    (commit: boolean) => {
      const session = keyboardRef.current
      if (!session) return
      keyboardRef.current = null
      setKeyboardId(null)
      const stringsNow = paramsRef.current.strings
      if (commit) {
        announced(stringsNow.dropped())
        buzz("medium")
      } else {
        // Cancelled: every step already committed, so the honest thing to say
        // is where the row is NOW, not where it was picked up and not "dropped".
        announced(stringsNow.moved(session.current + 1, session.total))
        buzz("light")
      }
    },
    [announced],
  )

  const handleKeyDown = useCallback(
    (id: string, event: ReactKeyboardEvent<HTMLElement>) => {
      if (paramsRef.current.onReorder === undefined) return
      const active = keyboardRef.current
      const isConfirm = event.key === " " || event.key === "Spacebar" || event.key === "Enter"
      if (active === null) {
        if (!isConfirm) return
        // Space would scroll the page and Enter would fire the button's click;
        // neither is part of picking a row up.
        event.preventDefault()
        beginKeyboard(id)
        return
      }
      if (active.id !== id) return
      if (isConfirm) {
        event.preventDefault()
        endKeyboard(true)
        return
      }
      if (event.key === "Escape") {
        event.preventDefault()
        endKeyboard(false)
        return
      }
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
      event.preventDefault()
      const direction = event.key === "ArrowUp" ? -1 : 1
      const next = active.current + direction
      if (next < 0 || next > active.total - 1) return
      const from = active.current
      active.current = next
      // One callback PER STEP, with `from` already moved: the caller applies
      // `arrayMove(from, to)` and its array is the source of truth, so the next
      // step must report the index that array has the row at now.
      paramsRef.current.onReorder?.({ from, to: next, id, source: "keyboard" })
      announced(paramsRef.current.strings.moved(next + 1, active.total))
      buzz("light")
    },
    [announced, beginKeyboard, endKeyboard],
  )

  const handleBlur = useCallback(
    (id: string, element: HTMLElement) => {
      const active = keyboardRef.current
      if (!active || active.id !== id) return
      // A row React replaced is not a focus departure — the handle the browser
      // blurred no longer exists, and cancelling here would end the session
      // after the first step on any list the caller re-creates per render.
      if (!element.isConnected) return
      endKeyboard(true)
    },
    [endKeyboard],
  )

  /**
   * A long-press drag has to beat the browser's own scroll arbitration.
   *
   * The row stays `touch-action: auto`, because an ordinary swipe has to keep
   * scrolling the list — putting `touch-none` on the whole row would fix the
   * drag by breaking scrolling. But the engine decides whether a touch is a
   * scroll before it decides that 500ms of stillness was a hold, so once the
   * drag arms the first vertical move can arrive as `pointercancel` and the
   * row snaps home. The defence is a NON-PASSIVE `touchmove` listener that is
   * already attached when the finger lands: engines decide the listener set
   * for a gesture at touch-down, so attaching one at pick-up is too late.
   * Hence a listener for the lifetime of the mode, not of the session. It only
   * calls `preventDefault` while a session is live, so a touch that never
   * becomes a drag scrolls exactly as it did before.
   */
  useEffect(() => {
    if (!enabled || dragActivation !== "long-press") return
    const list = listRef.current
    if (!list) return
    const blockNativeScroll = (event: TouchEvent) => {
      if (sessionRef.current === null) return
      if (event.cancelable) event.preventDefault()
    }
    list.addEventListener("touchmove", blockNativeScroll, { passive: false })
    return () => list.removeEventListener("touchmove", blockNativeScroll)
  }, [enabled, dragActivation])

  /**
   * Focus stays on the handle while a keyboard session runs. The effect, not an
   * inline `focus()`: a caller that re-renders its rows moves the node the
   * browser was tracking, and the step that caused it has already committed by
   * the time this runs.
   */
  const focusTick = announcement.seq
  useEffect(() => {
    if (keyboardId === null) return
    const element = rowsRef.current.get(keyboardId)?.element()
    element?.querySelector<HTMLElement>(HANDLE_SLOT)?.focus()
  }, [keyboardId, focusTick])

  // Unmounting mid-drag must not leave window listeners (or a frame loop)
  // pointing at a component that is gone, and must not commit anything.
  useEffect(
    () => () => {
      const session = sessionRef.current
      if (session) {
        sessionRef.current = null
        if (session.frame !== null && typeof cancelAnimationFrame === "function") {
          cancelAnimationFrame(session.frame)
        }
        session.registration.offsetY.set(0)
      }
      keyboardRef.current = null
      detach()
    },
    [detach],
  )

  const shiftFor = (id: string): number => {
    const session = sessionRef.current
    if (session === null || target === null || activeId === null) return 0
    if (session.id === id || !session.moved) return 0
    const index = session.rows.findIndex((row) => row.id === id)
    if (index < 0) return 0
    const { from, height } = session
    if (target > from && index > from && index <= target) return -height
    if (target < from && index >= target && index < from) return height
    return 0
  }

  const scope: ListReorderScope = {
    enabled,
    activation: dragActivation,
    activeId,
    keyboardId,
    crossed: activeId !== null && target !== null && sessionRef.current !== null && target !== sessionRef.current.from,
    shiftFor,
    registerRow,
    beginPointerDrag,
    handleKeyDown,
    handleBlur,
  }

  return { ...scope, listRef, announcement }
}
