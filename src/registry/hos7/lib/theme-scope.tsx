import {
  createContext,
  useContext,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from "react"

/**
 * The portal theme seam (Plan-037 B2, contract frozen in the plan card).
 *
 * Overlays portal to `document.body`, which takes the panel OUT of whatever
 * subtree declared the theme variables — the L009 field test's B1, and the
 * manual workaround there (re-pasting the same variables onto the panel's
 * style, once per overlay) is exactly what this seam productises.
 *
 * Two halves, split by line of ownership:
 *
 *  - B2 (this file) delivers the READ side: the `ThemeScopeContext` type and
 *    its minimal provider seam, plus the merge every overlay content root
 *    performs — context variables inlined onto the panel root, then the
 *    explicit `themeVars` prop over them, then the caller's own `style`.
 *    Nothing here knows what a theme IS; it moves named variables.
 *  - B6 delivers the WRITE side: the `<ThemeScope>` component (the context's
 *    provider with the whitelist and the dual-mode validation) and its
 *    recipes. B6 does not touch the overlay components — the seam below is
 *    the whole of their contract.
 *
 * Semantics (frozen with the contract):
 *
 *  - Nested scopes resolve NEAREST-WINS: an inner ThemeScope's value for a
 *    key replaces an outer one for the subtree it covers, exactly as the CSS
 *    cascade would have done had the panel stayed inside it.
 *  - Dynamic updates ride React rendering: the provider's value is a plain
 *    prop, so a new value re-renders the consumers and the panel's inline
 *    variables follow — no subscription mechanism exists to fall out of sync.
 */

/** A set of CSS custom properties by name, `--card` → value. */
export type ThemeVars = Record<string, string>

/**
 * The read-side seam. The default is empty: with no ThemeScope above, an
 * overlay adds no variables and renders exactly as before this seam existed.
 */
export const ThemeScopeContext = createContext<ThemeVars>({})

/**
 * The minimal provider seam. B6's `<ThemeScope>` is the public face; this
 * export exists so the overlay components and the tests can drive the context
 * without depending on B6's component (the split the plan card froze: B2
 * compiles and is testable with no B6 deliverable present).
 *
 * Nesting is NEAREST-WINS PER KEY, and that lives HERE rather than in B6's
 * component: the provider merges what it sits inside, so an inner scope
 * replaces the keys it names and leaves the rest of the outer scope standing —
 * the behaviour the CSS cascade would have given the subtree had the panel
 * never left it. B6's ThemeScope composes this provider and adds the
 * whitelist; it does not re-implement the merge (two merge implementations
 * would be the same drift the mirror tests exist to catch).
 */
export function ThemeScopeProvider({
  value,
  children,
}: {
  value: ThemeVars
  children: ReactNode
}) {
  const outer = useContext(ThemeScopeContext)
  const merged = useMemo(
    () => (Object.keys(outer).length === 0 ? value : { ...outer, ...value }),
    [outer, value],
  )
  return <ThemeScopeContext.Provider value={merged}>{children}</ThemeScopeContext.Provider>
}

/** Cast a ThemeVars map into React's inline-style shape. */
export function themeVarsStyle(vars: ThemeVars | undefined): CSSProperties {
  if (!vars) return {}
  const style: Record<string, string> = {}
  for (const [name, value] of Object.entries(vars)) {
    if (name.startsWith("--") && value !== "") style[name] = value
  }
  return style as CSSProperties
}

/**
 * What an overlay content root merges onto its panel: the scope's variables,
 * the explicit `themeVars` prop over them, the caller's `style` over both.
 * Later spreads win per key, which IS the contract — an explicit prop beats
 * an ambient scope, and a hand-written style beats everything, the way the
 * cascade would order them had the panel stayed in the subtree.
 *
 * The FUNCTION form (Base UI's state style — the Drawer primitive's snap
 * maths, whose signature is `(state) => CSSProperties | undefined`) is handled
 * HERE, not at the call site: the hook returns a wrapper of the same shape
 * that resolves the seam's variables and spreads the caller's result over
 * them, so the scope → themeVars → caller order holds per key and the caller
 * still wins. A call site that branched on `typeof style === "function"`
 * around this hook instead made its hook count depend on a prop (a React
 * crash the moment the form switched between renders) and silently dropped
 * the scope and themeVars whenever the function form was passed — the defect
 * the Plan-037 final review sent back. The overloads keep the Radix-based
 * overlays (whose `style` is a plain object) on the plain-object signature.
 */
export function usePortalThemeStyle(
  themeVars: ThemeVars | undefined,
  style: CSSProperties | undefined,
): CSSProperties
export function usePortalThemeStyle<State>(
  themeVars: ThemeVars | undefined,
  style: CSSProperties | ((state: State) => CSSProperties | undefined) | undefined,
): CSSProperties | ((state: State) => CSSProperties)
export function usePortalThemeStyle<State>(
  themeVars: ThemeVars | undefined,
  style: CSSProperties | ((state: State) => CSSProperties | undefined) | undefined,
): CSSProperties | ((state: State) => CSSProperties) {
  const scope = useContext(ThemeScopeContext)
  const portalStyle: CSSProperties = {
    ...themeVarsStyle(scope),
    ...themeVarsStyle(themeVars),
  }
  if (typeof style === "function") {
    return (state: State) => ({ ...portalStyle, ...style(state) })
  }
  return { ...portalStyle, ...style }
}
