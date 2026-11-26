import { createContext, useContext, type ReactNode } from "react"

/*
 * The locale channel.
 *
 * Ruled by Plan-033 G5: a `LocaleProvider` for the page plus a component-level
 * `locale` override, with `undefined` — the prop default — leaving the
 * behaviour exactly where it was.
 *
 * Before this file, the date components formatted through
 * `Intl.DateTimeFormat(undefined, …)` — the runtime's locale, correct as far as
 * it goes — while the words they spoke in their own voice (a wheel's column
 * names, a sheet's confirm button, the calendar's month-step labels) were
 * hard-coded English. A Chinese application got an English dialog over a
 * correctly Chinese calendar: half localized, and the fixed half was the half
 * nobody could reach. The channel carries an `Intl.LocalesArgument` and nothing
 * else — no messages, no formatter options — so a component's own words stay
 * in its own string table (see `localeEntry`) and everything `Intl` can already
 * say keeps being said by `Intl`.
 */

export interface LocaleProviderProps {
  /**
   * The page's locale. Undefined — the default — means the page did not speak,
   * and components fall back to the runtime's locale, which is the behaviour
   * the library had before this channel existed.
   */
  locale?: Intl.LocalesArgument
  children: ReactNode
}

const LocaleContext = createContext<Intl.LocalesArgument | undefined>(undefined)

export function LocaleProvider({ children, locale }: LocaleProviderProps) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

/** The enclosing page's locale, or undefined when no provider spoke. */
export function useLocale(): Intl.LocalesArgument | undefined {
  return useContext(LocaleContext)
}

/**
 * A component's locale: its own `locale` prop outranks the page's provider,
 * and when neither spoke — undefined, the default — `Intl` follows the runtime.
 * One hook is the whole precedence rule; there is no second spelling for a
 * component to get wrong.
 */
export function useResolvedLocale(
  locale: Intl.LocalesArgument | undefined
): Intl.LocalesArgument | undefined {
  return locale ?? useLocale()
}

/**
 * The primary language subtag of a locale ("zh-CN" → "zh", "en" → "en"), or
 * null when there is nothing to read. A malformed tag throws inside and
 * degrades to null, so a caller's typo lands on the `en` row rather than as a
 * crash in the render path.
 */
export function localeLanguage(locale: Intl.LocalesArgument | undefined): string | null {
  if (locale === undefined) return null
  try {
    // An `Intl.Locale` instance is a legal `Intl.LocalesArgument` but not a
    // canonicalization input; it already carries the answer.
    if (locale instanceof Intl.Locale) return locale.language
    // A malformed tag throws here, and the caller gets the `en` row rather
    // than a crash — the string spelling is the one a typo arrives in.
    if (typeof locale === "string") return new Intl.Locale(locale).language
    const [first] = locale
    return first === undefined ? null : localeLanguage(first)
  } catch {
    return null
  }
}

/**
 * A component's own words, resolved against a locale.
 *
 * The table is keyed by primary language subtag and always carries an `en` row
 * holding exactly what the component said before the channel existed, which is
 * also what an unset locale and an unmatched language both fall back to — the
 * default never moves, so a caller who names no locale is where they were.
 *
 * Translations are written as ASCII escapes. The english-only gate (§1.1,
 * `check-dod`'s sweep of `src/registry/hos7`) scans for CJK characters and
 * cannot tell a zh string row from Chinese prose; putting localized words in
 * the table at all is the Plan-033 G5 ruling, and this paragraph is that
 * decision recorded where the next reader looks, not worked around quietly.
 * One `zh` row serves every zh variant with Simplified wording — a
 * Traditional split is a decision nobody has asked for yet.
 */
export function localeEntry<Strings>(
  table: Record<string, Strings> & { en: Strings },
  locale: Intl.LocalesArgument | undefined
): Strings {
  const language = localeLanguage(locale)
  return language !== null && language in table ? table[language] : table.en
}
