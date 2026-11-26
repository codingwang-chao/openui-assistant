import type { ComponentProps, CSSProperties, Ref } from "react"
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import {
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  type MotionValue,
} from "framer-motion"

import { keyboardResizesLayout, supportsVisualViewport } from "../lib/platform"
import { cn } from "../lib/utils"
import {
  AppShellScrollCoordinatorContext,
  AppShellScrollCoordinatorProvider,
} from "../lib/app-shell-scroll-coordinator"
import { ScrollBar } from "./scroll-bar"

const AppShellScrollContext = createContext<MotionValue<number> | null>(null)

export function useAppShellScroll(): MotionValue<number> | null {
  return useContext(AppShellScrollContext)
}

export interface AppShellNavigationReport {
  depth: number
  hideChrome: boolean
  back: () => void
  backToRoot: () => void
}

interface AppShellNavChromeContextValue {
  hidden: boolean
  navigation: AppShellNavigationReport | null
  reportNavigation: (id: string, report: AppShellNavigationReport | null) => void
}

const AppShellNavChromeContext = createContext<AppShellNavChromeContextValue | null>(null)

export function useAppShellNavChrome(): AppShellNavChromeContextValue | null {
  return useContext(AppShellNavChromeContext)
}

export interface AppShellProps extends ComponentProps<"div"> {
  safeArea?: boolean
  windowActive?: boolean
}

export function AppShell({
  safeArea = true,
  windowActive = true,
  className,
  style,
  ...props
}: AppShellProps) {
  const scroll = useMotionValue(0)

  const navigationLedger = useRef(new Map<string, AppShellNavigationReport>())
  const [navChrome, setNavChrome] = useState<{
    hidden: boolean
    navigation: AppShellNavigationReport | null
  }>({ hidden: false, navigation: null })
  const reportNavigation = useCallback((id: string, report: AppShellNavigationReport | null) => {
    if (report === null) navigationLedger.current.delete(id)
    else navigationLedger.current.set(id, report)
    let hidden = false
    let navigation: AppShellNavigationReport | null = null
    for (const reported of navigationLedger.current.values()) {
      if (reported.hideChrome && reported.depth >= 2) hidden = true
      if (navigation === null || reported.depth > navigation.depth) navigation = reported
    }
    setNavChrome((previous) => {
      if (
        previous.hidden === hidden &&
        previous.navigation?.depth === navigation?.depth &&
        previous.navigation?.back === navigation?.back &&
        previous.navigation?.backToRoot === navigation?.backToRoot
      ) {
        return previous
      }
      return { hidden, navigation }
    })
  }, [])
  const navChromeValue = useMemo(
    () => ({ hidden: navChrome.hidden, navigation: navChrome.navigation, reportNavigation }),
    [navChrome, reportNavigation],
  )

  return (
    <AppShellScrollCoordinatorProvider>
      <AppShellScrollContext.Provider value={scroll}>
      <AppShellNavChromeContext.Provider value={navChromeValue}>
      <div
        data-slot="app-shell"
        data-window-active={windowActive ? "true" : "false"}
        data-nav-chrome={navChrome.hidden ? "hidden" : "visible"}
        className={cn(
          "relative flex h-[100dvh] w-full flex-col",
          "has-[[data-slot=tab-bar]]:data-[nav-chrome=visible]:[--tab-bar-overlay-inset:var(--app-shell-footer-height,calc(16px+56px+var(--safe-bottom)))]",
          "has-[[data-slot=tab-bar][data-projection=side]]:data-[nav-chrome=visible]:[--tab-bar-overlay-inset:0px]",
          "has-[[data-slot=tab-bar][data-projection=side]]:[--tab-bar-sidebar-inset:calc(var(--page-margin)+var(--tab-bar-w))]",
          "has-[[data-slot=tab-bar][data-projection=auto]]:lg8:data-[nav-chrome=visible]:[--tab-bar-overlay-inset:0px]",
          "has-[[data-slot=tab-bar][data-projection=auto]]:lg8:[--tab-bar-sidebar-inset:calc(var(--page-margin)+var(--tab-bar-w))]",
          "has-[[data-slot=navigation-bar][data-variant=floating]]:[--navigation-bar-overlay-inset:calc(var(--app-shell-header-height,calc(56px+var(--safe-top)))+16px)]",
          "[--sidebar-navigation-selected-plate:var(--accent)]",
          "[--sidebar-navigation-selected-ink:var(--accent-foreground)]",
          'data-[window-active=false]:[--sidebar-navigation-selected-plate:var(--muted)]',
          'data-[window-active=false]:[--sidebar-navigation-selected-ink:var(--muted-foreground)]',
          "[overflow-x:clip]",
          "bg-canvas",
          className,
        )}
        style={
          {
            "--safe-top": safeArea
              ? "max(env(safe-area-inset-top, 0px), var(--frame-safe-top, 0px))"
              : "0px",
            "--safe-bottom": safeArea
              ? "max(env(safe-area-inset-bottom, 0px), var(--frame-safe-bottom, 0px))"
              : "0px",
            "--tab-bar-safe-area": "0px",
            ...style,
          } as CSSProperties
        }
        {...props}
      />
      </AppShellNavChromeContext.Provider>
      </AppShellScrollContext.Provider>
    </AppShellScrollCoordinatorProvider>
  )
}

export type AppShellChrome = "thin" | "regular" | "thick" | "ultra-thin" | "ultra-thick"

const CHROME_CLASS: Record<AppShellChrome, string> = {
  thin: "chrome-blur-thin",
  regular: "chrome-blur-regular",
  thick: "chrome-blur-thick",
  "ultra-thin": "chrome-blur-ultra-thin",
  "ultra-thick": "chrome-blur-ultra-thick",
}

export interface AppShellHeaderProps extends ComponentProps<"header"> {
  chrome?: AppShellChrome
}

export function AppShellHeader({ chrome, className, ref, ...props }: AppShellHeaderProps) {
  const innerRef = useRef<HTMLElement | null>(null)
  const setRef = (node: HTMLElement | null) => {
    innerRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) (ref as { current: HTMLElement | null }).current = node
  }
  useAppShellSlotHeight(innerRef, "--app-shell-header-height")

  return (
    <header
      data-slot="app-shell-header"
      ref={setRef as Ref<HTMLElement>}
      className={cn(
        "shrink-0 [padding-top:var(--safe-top)]",
        "[padding-inline-start:var(--tab-bar-sidebar-inset,0px)]",
        "has-[[data-slot=navigation-bar][data-variant=floating]]:absolute",
        "has-[[data-slot=navigation-bar][data-variant=floating]]:inset-x-0",
        "has-[[data-slot=navigation-bar][data-variant=floating]]:top-0",
        "has-[[data-slot=navigation-bar][data-variant=floating]]:z-[var(--z-nav)]",
        chrome !== undefined && CHROME_CLASS[chrome],
        className,
      )}
      {...props}
    />
  )
}

function useAppShellSlotHeight(ref: { current: HTMLElement | null }, property: string): void {
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const root = node.closest("[data-slot=app-shell]")
    if (!(root instanceof HTMLElement)) return
    if (typeof ResizeObserver === "undefined") return
    let frame = 0
    const publish = () => {
      frame = 0
      root.style.setProperty(property, `${node.offsetHeight}px`)
    }
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(publish)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(node)
    return () => {
      observer.disconnect()
      if (frame !== 0) cancelAnimationFrame(frame)
      root.style.removeProperty(property)
    }
  }, [property, ref])
}

function useSidebarProjection(footerRef: { current: HTMLElement | null }): boolean {
  const [sidebar, setSidebar] = useState(false)
  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return
    const band = getComputedStyle(document.documentElement)
      .getPropertyValue("--breakpoint-lg8")
      .trim()
    const mql =
      typeof window.matchMedia === "function"
        ? window.matchMedia(`(min-width: ${band || "840px"})`)
        : null
    const resolve = () => {
      const projection = footer.querySelector("[data-slot=tab-bar]")?.getAttribute("data-projection")
      setSidebar(projection === "side" || (projection === "auto" && (mql?.matches ?? false)))
    }
    resolve()
    mql?.addEventListener("change", resolve)
    const observer = new MutationObserver(resolve)
    observer.observe(footer, { attributeFilter: ["data-projection"], attributes: true, subtree: true })
    return () => {
      mql?.removeEventListener("change", resolve)
      observer.disconnect()
    }
  }, [footerRef])
  return sidebar
}

export interface AppShellContentProps extends ComponentProps<"main"> {
  scrollKey?: string
  keyboardAvoiding?: boolean
}

export function AppShellContent({
  keyboardAvoiding = true,
  className,
  style,
  children,
  ref,
  scrollKey,
  ...props
}: AppShellContentProps) {
  const innerRef = useRef<HTMLElement | null>(null)
  const publishedEarly = useContext(AppShellScrollContext)
  const keyOffsets = useRef(new Map<string, number>())
  const activeKey = useRef<string | null>(scrollKey ?? null)
  const restoring = useRef(false)
  const lastOffset = useRef(0)

  const coordinator = useContext(AppShellScrollCoordinatorContext)
  const setRef = (node: HTMLElement | null) => {
    innerRef.current = node
    if (coordinator) {
      coordinator.scroller = node
      coordinator.publish = (offset) => publishedEarly?.set(offset)
      coordinator.current = () => lastOffset.current
      coordinator.keyed = () => scrollKey !== undefined
    }
    if (typeof ref === "function") ref(node)
    else if (ref) (ref as { current: HTMLElement | null }).current = node
  }

  const published = publishedEarly
  const { scrollY } = useScroll({ container: innerRef })
  useMotionValueEvent(scrollY, "change", (latest) => {
    if (restoring.current) return
    published?.set(latest)
  })

  useLayoutEffect(() => {
    const element = innerRef.current
    if (!element) return
    const record = () => {
      lastOffset.current = element.scrollTop
      const key = activeKey.current
      if (key !== null) keyOffsets.current.set(key, element.scrollTop)
    }
    element.addEventListener("scroll", record, { passive: true })
    record()
    return () => element.removeEventListener("scroll", record)
  }, [])

  useLayoutEffect(() => {
    const previous = activeKey.current
    const next = scrollKey ?? null
    activeKey.current = next
    if (next === null || next === previous) return
    const offset = keyOffsets.current.get(next) ?? 0
    restoring.current = true
    coordinator?.restore("scroll-key", offset)
    restoring.current = false
  }, [scrollKey])

  useEffect(() => {
    if (!keyboardAvoiding) return
    if (!supportsVisualViewport()) return 
    const viewport = window.visualViewport
    if (!viewport) return
    const update = () => {
      const inset = keyboardResizesLayout()
        ? 0
        : Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
      document.documentElement.style.setProperty("--kb-inset", `${inset}px`)
    }
    update()
    viewport.addEventListener("resize", update)
    viewport.addEventListener("scroll", update)
    return () => {
      viewport.removeEventListener("resize", update)
      viewport.removeEventListener("scroll", update)
      document.documentElement.style.removeProperty("--kb-inset")
    }
  }, [keyboardAvoiding])

  return (
    <main
      data-slot="app-shell-content"
      ref={setRef as Ref<HTMLElement>}
      className={cn(
        "scroll-area relative min-h-0 min-w-0 flex-1 overscroll-contain",
        "[&>*]:shrink-0",
        "[padding-inline:var(--page-margin)]",
        "[padding-inline-start:calc(var(--page-margin)+var(--tab-bar-sidebar-inset,0px))]",
        className,
      )}
      style={style}
      {...props}
    >
      <div
        data-slot="app-shell-content-reserve"
        style={{
          paddingBottom: "var(--tab-bar-overlay-inset,0px)",
          paddingTop:
            "calc(var(--navigation-bar-overlay-inset,0px) + var(--navigation-bar-dock-release,0px))",
        }}
      >
        {children}
      </div>
      <ScrollBar containerRef={innerRef} />
    </main>
  )
}

export interface AppShellFooterProps extends ComponentProps<"footer"> {
  chrome?: AppShellChrome
}

export function AppShellFooter({ chrome, className, ref, ...props }: AppShellFooterProps) {
  const innerRef = useRef<HTMLElement | null>(null)
  const setRef = (node: HTMLElement | null) => {
    innerRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) (ref as { current: HTMLElement | null }).current = node
  }

  useAppShellSlotHeight(innerRef, "--app-shell-footer-height")

  const navHidden = useAppShellNavChrome()?.hidden ?? false
  const sidebar = useSidebarProjection(innerRef)
  const footerHidden = navHidden && !sidebar

  useEffect(() => {
    if (!footerHidden) return
    const active = document.activeElement
    if (!(active instanceof HTMLElement) || !innerRef.current?.contains(active)) return
    const topScreen = innerRef.current
      .closest("[data-slot=app-shell]")
      ?.querySelector<HTMLElement>("[data-slot=page-stack-screen]:not([inert])")
    if (topScreen) topScreen.focus({ preventScroll: true })
    else active.blur()
  }, [footerHidden])

  return (
    <footer
      data-slot="app-shell-footer"
      ref={setRef as Ref<HTMLElement>}
      inert={footerHidden}
      className={cn(
        "shrink-0 [padding-bottom:var(--safe-bottom)]",
        "has-[[data-slot=tab-bar][data-form=default]]:[padding-bottom:max(var(--safe-bottom),8px)]",
        "transition-opacity duration-[calc(var(--motion-duration-fast)*var(--motion-scale))]",
        footerHidden && "opacity-0 pointer-events-none",
        "pl-[max(var(--frame-safe-left,0px),var(--safe-left))]",
        "pr-[max(var(--frame-safe-right,0px),var(--safe-right))]",
        "has-[[data-slot=tab-bar]]:absolute",
        "has-[[data-slot=tab-bar]]:inset-x-0",
        "has-[[data-slot=tab-bar]]:bottom-0",
        "has-[[data-slot=tab-bar]]:z-[var(--z-nav)]",
        "has-[[data-slot=tab-bar][data-projection=side]]:inset-y-0",
        "has-[[data-slot=tab-bar][data-projection=side]]:right-auto",
        "has-[[data-slot=tab-bar][data-projection=side]]:flex",
        "has-[[data-slot=tab-bar][data-projection=auto]]:lg8:inset-y-0",
        "has-[[data-slot=tab-bar][data-projection=auto]]:lg8:right-auto",
        "has-[[data-slot=tab-bar][data-projection=auto]]:lg8:flex",
        "has-[[data-slot=tab-bar]]:pointer-events-none",
        "has-[[data-slot=tab-bar]]:[&_[data-slot=tab-bar]]:pointer-events-auto",
        chrome !== undefined && `${CHROME_CLASS[chrome]} [--chrome-fade:linear-gradient(to_top,black_55%,transparent)]`,
        className,
      )}
      {...props}
    />
  )
}

export function AppShellBleed({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="app-shell-bleed"
      className={cn("[margin-inline:calc(-1*var(--page-margin))]", className)}
      {...props}
    />
  )
}
