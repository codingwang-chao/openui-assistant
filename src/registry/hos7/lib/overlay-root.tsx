import { createContext, useContext, useEffect, useRef, type ReactNode } from "react"

import { trackInteractionModality } from "./interaction-modality"

/**
 * Where an isolated surface's overlays should mount, when the default
 * `document.body` is not the right answer.
 *
 * CONVENTIONS §1.13 keeps `document.body` as the default target for every
 * portal, and that is deliberate: `position: fixed` resolves against the
 * viewport unless an ancestor establishes a containing block, so retargeting a
 * portal under a transformed AppShell content layer moves the overlay somewhere
 * else entirely. The exception this module exists for is the *isolated
 * surface* — a full-screen preview, a playground canvas, a phone frame drawn
 * inside a documentation page, an iframe document. There the host's body is
 * outside the surface, and an overlay that mounts there escapes the thing the
 * user is looking at.
 *
 * `OverlayRoot` provides one target to every overlay below it. A Content that
 * takes its own `container` prop still wins over this context; a Content with
 * neither keeps the body default byte for byte. Buttons, fields and overlays
 * inside the target all live in the same DOM subtree, so the browser resolves
 * their fixed positioning and hit-testing against the surface the host built.
 *
 * The provider renders no host element. That is not an optimisation: a wrapper
 * would enter the DOM between whatever composed the surface and the overlay,
 * and the same content-model problem that removed the overlays' own host spans
 * (a menu inside a list turning `<ul> > <li>` into `<ul> > <div> > <li>`) would
 * come back here. The context is the whole contract.
 */
export const OverlayRootContext = createContext<HTMLElement | null | undefined>(undefined)

/**
 * The real `modal` state of the enclosing overlay root.
 *
 * Radix exposes `modal` only on the Root (`Dialog`, `DropdownMenu`, `Popover`),
 * and Base UI on the Drawer root; a Content part cannot read it from the
 * primitive. The compound Root wrappers in this library publish their resolved
 * default here, so a container-mode Content can scope the extra scroll lock and
 * focus trap to overlays that are actually modal. A non-modal Popover in a
 * preview must not freeze the preview or trap Tab — that would be a new
 * interaction, not a changed mount point.
 */
export const OverlayModalContext = createContext<boolean | undefined>(undefined)

/** The resolved modal state, falling back to the part's own primitive default. */
export function useOverlayModal(fallback: boolean): boolean {
  return useContext(OverlayModalContext) ?? fallback
}

/**
 * The marker a host puts on the element that owns its surface — the phone
 * frame, the iframe's body, the preview pane. `OverlayRoot` publishes
 * `data-interaction-modality` there rather than on `document.documentElement`,
 * so JS and any `[data-interaction-modality=…] &` selector inside the surface
 * read that surface's answer. The library's built-in input focus rules are
 * spelled `html[data-interaction-modality=…]`, so they keep following the
 * React root document's `<html>`; an iframe-hosted app gets that for free,
 * while a same-document preview exposes the surface attribute to consumer CSS.
 */
export const OVERLAY_SURFACE_ROOT_ATTRIBUTE = "data-overlay-surface-root"

export interface OverlayRootProps {
  children?: ReactNode
  /**
   * The element overlays mount into. `null` means "the default body target";
   * omitted means "inherit the nearest OverlayRoot, or the body default".
   */
  container?: HTMLElement | null
  /**
   * Publish `data-interaction-modality` on the nearest surface root of
   * `container` (the first ancestor carrying
   * `data-overlay-surface-root`, or the container itself when there is none).
   * On by default: the attribute belongs on the surface the user is looking
   * at, and leaving it untracked would make a text field inside a preview
   * read an attribute the host page controls.
   */
  trackModality?: boolean
}

/**
 * Resolve the container an overlay part should use.
 *
 * `undefined` (not passed) falls through to the nearest `OverlayRoot`; an
 * explicit `null` is kept as `null`, which the primitives read as "the default
 * body target". Keeping those two apart is what makes the context an additive
 * default rather than an override.
 */
export function useOverlayContainer<T extends Element | DocumentFragment | null | undefined>(
  container?: T,
): T | HTMLElement | null | undefined {
  const contextual = useContext(OverlayRootContext)
  return container !== undefined ? container : contextual
}

/** The element the modality attribute belongs on. */
export function overlaySurfaceRoot(container: HTMLElement): HTMLElement {
  return container.closest<HTMLElement>(`[${OVERLAY_SURFACE_ROOT_ATTRIBUTE}]`) ?? container
}

/* ---------------------------------------------------------- scroll locking */

/**
 * The attribute `react-remove-scroll` (and therefore Radix) puts on the body
 * when it takes the global scroll lock. Watching it is how the scoped lock
 * notices a primitive that applied its lock after this component's effect.
 */
const SCROLL_LOCKED_ATTRIBUTE = "data-scroll-locked"

/**
 * The computed properties the primitives' scroll locks touch. They are
 * restored inline and important on the HOST document for as long as a
 * container-mode overlay is open: Radix's lock lives in a stylesheet rule
 * (`body[data-scroll-locked] { overflow: hidden !important; … }`), so a plain
 * inline value loses to it.
 */
const HOST_SCROLL_STYLE_PROPERTIES = [
  "overflow-x",
  "overflow-y",
  "position",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "width",
  "height",
  "box-sizing",
  "scroll-behavior",
  // Longhands, never the `overscroll-behavior` shorthand: a setter on the
  // shorthand writes the longhands, so an inline read-back would never agree
  // and the mutation observer below would keep re-applying.
  "overscroll-behavior-x",
  "overscroll-behavior-y",
  "scrollbar-gutter",
] as const

interface ElementStyleSnapshot {
  style: string | null
  values: Record<string, string>
}

interface HostScrollSnapshot {
  body: HTMLElement
  html: HTMLElement
  bodySnapshot: ElementStyleSnapshot
  htmlSnapshot: ElementStyleSnapshot
}

interface ScrollLockSnapshot {
  /** The element whose own scroll is stopped instead of the host body's. */
  target: HTMLElement
  /** The host document's elements the primitives lock, and how they looked. */
  host:
    | (HostScrollSnapshot & {
        /** Locks that already existed before this overlay; > 0 means "leave the host alone". */
        existingLocks: number
      })
    | null
}

/**
 * One lock per surface, ref-counted: two overlays in the same preview share
 * it, and the last one to close restores the frame's own overflow.
 */
const targetLocks = new Map<
  HTMLElement,
  { count: number; overflowY: string; overscrollBehavior: string }
>()

/**
 * The host document lock is shared by every container-mode overlay on the
 * page. The first one snapshots it; the last one restores it. A component that
 * mounts while another is already participating does not re-snapshot — it
 * would capture the already-neutralised values.
 */
let hostLockCount = 0
let hostLockSnapshot: HostScrollSnapshot | null = null

function snapshotElementStyle(element: HTMLElement, properties: readonly string[]): ElementStyleSnapshot {
  const computed = element.ownerDocument.defaultView?.getComputedStyle(element)
  const values: Record<string, string> = {}
  for (const property of properties) values[property] = computed?.getPropertyValue(property) ?? ""
  return { style: element.getAttribute("style"), values }
}

function restoreElementStyle(element: HTMLElement, snapshot: ElementStyleSnapshot): void {
  if (element.getAttribute("style") === snapshot.style) return
  if (snapshot.style === null) element.removeAttribute("style")
  else element.setAttribute("style", snapshot.style)
}

/**
 * The nearest element at or above the container that actually scrolls, without
 * ever walking into the host page's own scroller. A preview frame that only
 * clips (`overflow: hidden`) is itself the lock target; locking the page
 * behind it is exactly the leak this hook exists to prevent.
 */
function scrollLockTarget(container: HTMLElement): HTMLElement {
  const doc = container.ownerDocument
  let node: HTMLElement | null = container
  while (node && node !== doc.body && node !== doc.documentElement) {
    const overflowY = doc.defaultView?.getComputedStyle(node).overflowY
    if (overflowY && /(auto|scroll|overlay)/.test(overflowY)) return node
    node = node.parentElement
  }
  return container
}

function captureScrollLock(container: HTMLElement): ScrollLockSnapshot {
  const target = scrollLockTarget(container)

  const hostDocument = typeof document === "undefined" ? undefined : document
  const body = hostDocument?.body
  const html = hostDocument?.documentElement
  const host =
    body && html
      ? {
          body,
          html,
          existingLocks: Number(body.getAttribute(SCROLL_LOCKED_ATTRIBUTE) ?? "0") || 0,
          bodySnapshot: snapshotElementStyle(body, HOST_SCROLL_STYLE_PROPERTIES),
          htmlSnapshot: snapshotElementStyle(html, [
            "overflow-x",
            "overflow-y",
            "scroll-behavior",
            "scrollbar-gutter",
          ]),
        }
      : null

  return { target, host }
}

function releaseHostScroll(host: HostScrollSnapshot): void {
  for (const [element, snapshot] of [
    [host.body, host.bodySnapshot],
    [host.html, host.htmlSnapshot],
  ] as const) {
    for (const [property, value] of Object.entries(snapshot.values)) {
      if (
        element.style.getPropertyValue(property) === value &&
        element.style.getPropertyPriority(property) === "important"
      ) {
        continue
      }
      element.style.setProperty(property, value, "important")
    }
  }
}

function acquireScrollTarget(target: HTMLElement): void {
  const existing = targetLocks.get(target)
  if (existing) {
    existing.count += 1
    return
  }
  targetLocks.set(target, {
    count: 1,
    overflowY: target.style.overflowY,
    overscrollBehavior: target.style.overscrollBehavior,
  })
  target.style.overflowY = "hidden"
  target.style.overscrollBehavior = "contain"
}

function releaseScrollTarget(target: HTMLElement): void {
  const existing = targetLocks.get(target)
  if (!existing) return
  existing.count -= 1
  if (existing.count > 0) return
  targetLocks.delete(target)
  target.style.overflowY = existing.overflowY
  target.style.overscrollBehavior = existing.overscrollBehavior
}

function acquireHostScroll(host: HostScrollSnapshot): void {
  if (hostLockCount === 0) {
    hostLockSnapshot = host
    releaseHostScroll(host)
  }
  hostLockCount += 1
}

function releaseHostScrollLock(): void {
  hostLockCount -= 1
  if (hostLockCount > 0) return
  if (!hostLockSnapshot) return
  restoreElementStyle(hostLockSnapshot.body, hostLockSnapshot.bodySnapshot)
  restoreElementStyle(hostLockSnapshot.html, hostLockSnapshot.htmlSnapshot)
  hostLockSnapshot = null
}

/**
 * Keep a container-mode overlay's scroll lock inside its surface.
 *
 * The primitives lock the React root's `document.body`; a preview surface is
 * not that body, so opening a dialog inside one freezes the host page — the
 * exact leak CONVENTIONS §1.13's exception is meant to avoid. Here the host
 * document's lock is neutralised (inline `!important` computed originals beat
 * Radix's stylesheet rule) and the surface's own scroller is locked instead.
 *
 * The default path calls the hook with no container and does nothing, so the
 * primitive's body lock is byte-for-byte the shipped behaviour. An explicit
 * `null` (body default) is also inert.
 *
 * A pre-existing host lock (two modals stacked, or a host dialog already open)
 * is respected: the snapshot counts locks before this one mounts and leaves
 * the host alone when the count is not zero.
 */
export function useScopedScrollLock(
  container?: HTMLElement | null,
  enabled = true,
): void {
  const snapshotRef = useRef<{
    container: HTMLElement
    snapshot: ScrollLockSnapshot
  } | null>(null)
  // Captured during render, before any primitive's layout/passive effect can
  // touch the body, so the values restored are the ones the page had.
  if (enabled && container && snapshotRef.current?.container !== container) {
    snapshotRef.current = { container, snapshot: captureScrollLock(container) }
  }
  const snapshot =
    enabled && container && snapshotRef.current?.container === container
      ? snapshotRef.current.snapshot
      : null

  useEffect(() => {
    if (!snapshot) return
    const { target, host } = snapshot
    acquireScrollTarget(target)

    let observer: MutationObserver | undefined
    let joinedHost = false
    if (host && host.existingLocks === 0) {
      acquireHostScroll(host)
      joinedHost = true
      // One re-apply per external write. Comparing the serialized attribute
      // instead of individual properties keeps this settled even where a
      // property name is unsupported and its setter is a no-op.
      let lastStyle = host.body.getAttribute("style")
      const reapply = () => {
        if (!hostLockSnapshot) return
        const current = hostLockSnapshot.body.getAttribute("style")
        if (current === lastStyle) return
        releaseHostScroll(hostLockSnapshot)
        lastStyle = hostLockSnapshot.body.getAttribute("style")
      }
      observer = new MutationObserver(reapply)
      // Radix signals its lock with the attribute; Base UI writes body styles
      // directly (some of them a frame later, through its own animation-frame
      // scheduler), so both are watched.
      observer.observe(host.body, {
        attributes: true,
        attributeFilter: [SCROLL_LOCKED_ATTRIBUTE, "style"],
      })
    }

    return () => {
      observer?.disconnect()
      releaseScrollTarget(target)
      if (joinedHost) releaseHostScrollLock()
    }
  }, [snapshot])
}

/* ---------------------------------------------------------- focus trapping */

/**
 * The focusable elements a Tab cycle should visit, in document order. Only
 * rendered boxes count: a `display: none` control is not a stop.
 */
const TABBABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "object",
  "embed",
  "audio[controls]",
  "video[controls]",
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(",")

function tabbableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)).filter((element) => {
    if (element.tabIndex < 0 || element.getAttribute("aria-hidden") === "true") return false
    return element.getClientRects().length > 0
  })
}

/**
 * A Tab cycle for an overlay whose Portal lives in a DIFFERENT document than
 * the React root.
 *
 * Radix's FocusScope listens on the module's global `document`
 * (`@radix-ui/react-focus-scope/dist/index.mjs`), so a foreign-document portal
 * gets its initial focus but not its keyboard trap. This listener reads the
 * container's own `ownerDocument` and wraps Tab at the edges of the mounted
 * content. It is inert for the default path and for same-document containers,
 * where the primitive's richer trap (focusin guards, mutation handling) is the
 * one in charge.
 */
export function useCrossDocumentFocusTrap(
  container: HTMLElement | null | undefined,
  contentSelector: string,
  enabled = true,
): void {
  const foreignDocument =
    enabled && container && typeof document !== "undefined" && container.ownerDocument !== document
      ? container.ownerDocument
      : null

  useEffect(() => {
    if (!container || !foreignDocument) return
    const doc = foreignDocument

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return
      const content = container.querySelector<HTMLElement>(contentSelector)
      if (!content) return
      const tabbables = tabbableElements(content)
      const active = doc.activeElement as HTMLElement | null

      if (tabbables.length === 0) {
        event.preventDefault()
        content.focus()
        return
      }
      const first = tabbables[0]!
      const last = tabbables[tabbables.length - 1]!
      if (!active || !content.contains(active)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
        return
      }
      if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      }
    }

    doc.addEventListener("keydown", onKeyDown, true)
    return () => doc.removeEventListener("keydown", onKeyDown, true)
  }, [container, contentSelector, foreignDocument])
}

/**
 * Mounts the container-mode mechanics with the overlay instead of with the
 * compound part.
 *
 * A Content wrapper (`DialogContent`, `SheetContent`, …) is rendered whether
 * the overlay is open or closed; the primitive's Presence is what mounts and
 * unmounts the portal children. Putting these hooks in the wrapper would take
 * the scroll lock on the first render and never release it. This null-rendering
 * guard sits INSIDE the primitive Content, so it mounts and unmounts with the
 * open panel and its cleanup is the close.
 */
export function OverlaySurfaceScope({
  container,
  contentSelector,
  modal,
}: {
  container: HTMLElement | null | undefined
  contentSelector: string
  /** The enclosing Root's real modal state; non-modal overlays get neither lock nor trap. */
  modal: boolean
}): null {
  useScopedScrollLock(container, modal)
  useCrossDocumentFocusTrap(container, contentSelector, modal)
  return null
}

export function OverlayRoot({
  children,
  container,
  trackModality = true,
}: OverlayRootProps) {
  const inherited = useContext(OverlayRootContext)
  const resolved = container !== undefined ? container : inherited

  useEffect(() => {
    if (!trackModality || !resolved) return
    return trackInteractionModality(overlaySurfaceRoot(resolved))
  }, [resolved, trackModality])

  return <OverlayRootContext.Provider value={resolved}>{children}</OverlayRootContext.Provider>
}
