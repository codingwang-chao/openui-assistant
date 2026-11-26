import { createContext, useContext, useMemo, useRef, type ReactNode } from "react"

/**
 * The shell's scroll coordinator (Plan-043 A3) — an INTERNAL seam, not a
 * public API.
 *
 * The shell owns exactly one physical scroller ([data-slot=app-shell-content])
 * and publishes its offset as one MotionValue. Two logical layers want to
 * move it: the content's own `scrollKey` tab namespace and a PageStack's
 * push/pop screen memory. The defect this closes (#151): the App wrote tabs
 * with a `key` that remounted the subtree while the shell scroller kept its
 * single offset, so the new tab inherited wherever the old one was scrolled.
 *
 * The coordinator is the single writer. AppShellContent installs the scroller
 * node and the same-commit publish hook when it mounts; every restore is a
 * REQUEST from a named source, clamped and written synchronously in the
 * caller's layout phase, so the DOM scrollTop and the published MotionValue
 * land together — navigation-bar's collapse must not see a stale frame.
 * AppShell mounts the provider; nothing else ever touches the scroller.
 *
 * Why a lib and not a part of ui/app-shell.tsx: page-stack must not import a
 * ui module back (the same closure rule list-media-context follows), while
 * both files may share this internal seam.
 */

/** Who asked for a restore — recorded for the dev diagnostics below. */
export type ScrollRestoreSource = "scroll-key" | "page-stack"

export interface AppShellScrollCoordinator {
  /** The one physical scroller, installed by AppShellContent's ref. */
  scroller: HTMLElement | null
  /** Publishes the offset to the shell MotionValue in the same commit. */
  publish: ((offset: number) => void) | null
  /**
   * The last offset AppShellContent's NATIVE scroll listener recorded — in
   * the scroll event's own task, not a frame later. The coordinator's
   * authoritative "where the reader is", for savers that run in a layout
   * phase where the DOM has already swapped content and the scroller's own
   * scrollTop reads back clamped garbage. Null before the listener installs.
   */
  current: (() => number | null) | null
  /**
   * True while AppShellContent carries a scrollKey — i.e. the tab namespace
   * is the KEY SWITCH's to keep. A saver/restore that semantically IS a tab
   * switch (PageStack's replace) stands down when this is true, per A3's
   * arbitration: the key switch's commit lands first, in the layout phase,
   * and stands; only pushes and pops win over it.
   */
  keyed: (() => boolean) | null
  /**
   * Clamp and write a restore request. Synchronous — call from a layout
   * effect so the next paint already shows the restored position.
   */
  restore(source: ScrollRestoreSource, offset: number): void
}

export const AppShellScrollCoordinatorContext = createContext<AppShellScrollCoordinator | null>(null)

/** Read the shell's scroll coordinator, or null outside an AppShell. */
export function useAppShellScrollCoordinator(): AppShellScrollCoordinator | null {
  return useContext(AppShellScrollCoordinatorContext)
}

/** The provider AppShell mounts. Owns the coordinator box; renders nothing. */
export function AppShellScrollCoordinatorProvider({ children }: { children: ReactNode }) {
  // A mutable box on purpose: the scroller node and the publish hook are
  // installed through refs (not state) so registering them never re-renders
  // the shell, and a request arriving mid-registration simply finds the
  // current pair. One shell, one scroller (T6) — there is no list to manage.
  const box = useRef<AppShellScrollCoordinator>(null as unknown as AppShellScrollCoordinator)
  if (box.current === null) {
    box.current = {
      scroller: null,
      publish: null,
      current: null,
      keyed: null,
      restore(source: ScrollRestoreSource, offset: number) {
        const { scroller, publish } = box.current
        if (!scroller) return
        const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        const clamped = Math.max(0, Math.min(offset, max))
        scroller.scrollTop = clamped
        publish?.(clamped)
        void source
      },
    }
  }
  const value = useMemo(() => box.current, [])
  return <AppShellScrollCoordinatorContext.Provider value={value}>{children}</AppShellScrollCoordinatorContext.Provider>
}
