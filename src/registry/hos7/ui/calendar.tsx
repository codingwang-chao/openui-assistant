import { useEffect, useId, useMemo, useRef, useState } from "react"
import type { ComponentProps, KeyboardEvent } from "react"

import { localeEntry, useResolvedLocale } from "../lib/locale"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

const DAYS_IN_WEEK = 7

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

function addMonthsClamped(date: Date, amount: number): Date {
  const target = addMonths(date, amount)
  return new Date(
    target.getFullYear(),
    target.getMonth(),
    Math.min(date.getDate(), daysInMonth(target))
  )
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function weeksOfMonth(month: Date, weekStartsOn: number): Date[][] {
  const first = startOfMonth(month)
  const lead = (first.getDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK
  const cells = Math.ceil((lead + daysInMonth(first)) / DAYS_IN_WEEK) * DAYS_IN_WEEK
  const start = addDays(first, -lead)
  const weeks: Date[][] = []
  for (let index = 0; index < cells; index += DAYS_IN_WEEK) {
    weeks.push(
      Array.from({ length: DAYS_IN_WEEK }, (_, offset) => addDays(start, index + offset))
    )
  }
  return weeks
}

function weekdayLabels(weekStartsOn: number, locale: Intl.LocalesArgument | undefined): string[] {
  const format = new Intl.DateTimeFormat(locale, { weekday: "short" })
  const sunday = new Date(2021, 7, 1)
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) =>
    format.format(addDays(sunday, (weekStartsOn + index) % DAYS_IN_WEEK))
  )
}

const STEP_LABELS = {
  en: { previous: "Previous month", next: "Next month" },
  zh: { previous: "\u4e0a\u4e2a\u6708", next: "\u4e0b\u4e2a\u6708" },
} as const satisfies Record<string, { previous: string; next: string }>

export type CalendarRange = { from: Date; to?: Date }

export type CalendarValue = Date | Date[] | CalendarRange | null

function asRange(value: CalendarValue | undefined): CalendarRange | null {
  if (value === null || value === undefined) return null
  if (value instanceof Date || Array.isArray(value)) return null
  return value
}

function asDates(value: CalendarValue | undefined): Date[] {
  if (value === null || value === undefined) return []
  if (value instanceof Date) return [value]
  if (Array.isArray(value)) return value
  return value.to === undefined ? [value.from] : [value.from, value.to]
}

interface DayFlags {
  selected: boolean
  rangeStart: boolean
  rangeMiddle: boolean
  rangeEnd: boolean
}

const NO_FLAGS: DayFlags = {
  selected: false,
  rangeStart: false,
  rangeMiddle: false,
  rangeEnd: false,
}

function dayFlags(date: Date, mode: CalendarMode, value: CalendarValue | undefined): DayFlags {
  if (mode === "range") {
    const range = asRange(value)
    if (range === null) return NO_FLAGS
    const from = startOfDay(range.from)
    const to = range.to === undefined ? undefined : startOfDay(range.to)
    const rangeStart = isSameDay(date, from)
    const rangeEnd = to !== undefined && isSameDay(date, to)
    const rangeMiddle = to !== undefined && !rangeStart && !rangeEnd && date > from && date < to
    return { selected: rangeStart || rangeEnd || rangeMiddle, rangeStart, rangeMiddle, rangeEnd }
  }
  return {
    ...NO_FLAGS,
    selected: asDates(value).some((entry) => isSameDay(entry, date)),
  }
}

const STEP_MOTION =
  "transition-colors duration-[calc(var(--motion-duration-fast)*var(--motion-scale))] ease-(--motion-ease-standard)"

const STEP_CLASSES = [
  "flex size-[var(--tap-min)] shrink-0 cursor-pointer appearance-none items-center justify-center",
  "rounded-[var(--radius-999)] text-foreground outline-none select-none",
  STEP_MOTION,
  "hover:bg-(--harmony-interactive-hover) active:bg-(--harmony-interactive-pressed)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "disabled:pointer-events-none disabled:opacity-40",
].join(" ")

const DAY_CLASSES = [
  "flex size-[var(--tap-min)] shrink-0 cursor-pointer appearance-none items-center justify-center",
  "rounded-[var(--radius-999)] tabular-nums outline-none select-none",
  "text-[length:var(--text-base)] leading-[var(--leading-24)] font-normal text-foreground",
  STEP_MOTION,
  "hover:bg-[linear-gradient(var(--harmony-interactive-hover),var(--harmony-interactive-hover))]",
  "active:bg-[linear-gradient(var(--harmony-interactive-pressed),var(--harmony-interactive-pressed))]",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "disabled:pointer-events-none disabled:opacity-40",
  "data-outside:text-muted-foreground",
  "aria-[current=date]:font-medium aria-[current=date]:text-(--accent-foreground)",
  "[[aria-selected=true]>&:not([data-range-middle])]:bg-primary",
  "[[aria-selected=true]>&:not([data-range-middle])]:font-medium",
  "[[aria-selected=true]>&:not([data-range-middle])]:text-primary-foreground",
].join(" ")

const RANGE_BAND_MIDDLE = "bg-accent"
const RANGE_BAND_START = "bg-[linear-gradient(to_right,transparent_50%,var(--accent)_50%)]"
const RANGE_BAND_END = "bg-[linear-gradient(to_left,transparent_50%,var(--accent)_50%)]"

function rangeBandClass(flags: DayFlags, closed: boolean): string | undefined {
  if (flags.rangeMiddle) return RANGE_BAND_MIDDLE
  if (!closed) return undefined
  if (flags.rangeStart && !flags.rangeEnd) return RANGE_BAND_START
  if (flags.rangeEnd && !flags.rangeStart) return RANGE_BAND_END
  return undefined
}

type CalendarMode = "single" | "multiple" | "range"

export interface CalendarProps
  extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  mode?: "single" | "multiple" | "range"
  size?: "default" | "compact"
  value?: CalendarValue
  defaultValue?: CalendarValue
  onValueChange?: (value: CalendarValue) => void
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  weekStartsOn?: number
  dateDisabled?: (date: Date) => boolean
  locale?: Intl.LocalesArgument
  previousMonthLabel?: string
  nextMonthLabel?: string
}

export function Calendar({
  className,
  dateDisabled,
  defaultMonth,
  defaultValue,
  locale,
  mode = "single",
  month,
  nextMonthLabel,
  onMonthChange,
  onValueChange,
  previousMonthLabel,
  size = "default",
  value,
  weekStartsOn = 1,
  ...props
}: CalendarProps) {
  const titleId = useId()
  const resolvedLocale = useResolvedLocale(locale)
  const stepLabels = localeEntry(STEP_LABELS, resolvedLocale)

  const [internalValue, setInternalValue] = useState<CalendarValue>(defaultValue ?? null)
  const isValueControlled = value !== undefined
  const currentValue = isValueControlled ? value : internalValue

  const [internalMonth, setInternalMonth] = useState<Date>(() =>
    startOfMonth(defaultMonth ?? asDates(defaultValue ?? value)[0] ?? new Date())
  )
  const isMonthControlled = month !== undefined
  const visibleMonth = startOfMonth(isMonthControlled ? month : internalMonth)
  const monthYear = visibleMonth.getFullYear()
  const monthIndex = visibleMonth.getMonth()

  const weeks = useMemo(
    () => weeksOfMonth(new Date(monthYear, monthIndex, 1), weekStartsOn),
    [monthYear, monthIndex, weekStartsOn]
  )
  const weekdays = useMemo(() => weekdayLabels(weekStartsOn, resolvedLocale), [weekStartsOn, resolvedLocale])
  const titleFormat = useMemo(
    () => new Intl.DateTimeFormat(resolvedLocale, { month: "long", year: "numeric" }),
    [resolvedLocale]
  )
  const dayFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(resolvedLocale, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    [resolvedLocale]
  )

  const today = startOfDay(new Date())
  const isDisabled = (date: Date) => dateDisabled?.(date) === true
  const rangeClosed = mode === "range" && asRange(currentValue)?.to !== undefined

  const [focusedDate, setFocusedDate] = useState<Date | null>(null)
  const [monthAnnouncement, setMonthAnnouncement] = useState("")
  const dayNodes = useRef(new Map<string, HTMLButtonElement>())
  const pendingFocus = useRef<string | null>(null)

  useEffect(() => {
    const key = pendingFocus.current
    if (key === null) return
    pendingFocus.current = null
    dayNodes.current.get(key)?.focus()
  })

  const days = weeks.flat()
  const inGrid = (date: Date) => days.some((entry) => isSameDay(entry, date))

  const tabbable =
    [focusedDate, asDates(currentValue)[0], today, new Date(monthYear, monthIndex, 1)].find(
      (candidate): candidate is Date =>
        candidate !== undefined && candidate !== null && inGrid(candidate) && !isDisabled(candidate)
    ) ??
    days.find((entry) => !isDisabled(entry)) ??
    null

  function changeMonth(next: Date) {
    if (!isMonthControlled) setInternalMonth(next)
    onMonthChange?.(next)
  }

  function stepMonth(amount: number) {
    const next = addMonths(visibleMonth, amount)
    changeMonth(next)
    setMonthAnnouncement(titleFormat.format(next))
  }

  function moveFocusTo(date: Date) {
    setFocusedDate(date)
    pendingFocus.current = dayKey(date)
    if (!isSameMonth(date, visibleMonth)) {
      changeMonth(startOfMonth(date))
      setMonthAnnouncement("")
    }
  }

  function firstEnabled(start: Date, step: number, limit: number): Date | null {
    for (let index = 0; index < limit; index += 1) {
      const candidate = addDays(start, step * index)
      if (!isDisabled(candidate)) return candidate
    }
    return null
  }

  function handleDayKeyDown(event: KeyboardEvent<HTMLButtonElement>, date: Date) {
    if (event.defaultPrevented) return
    const offsetInWeek = (date.getDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK
    let target: Date | null = null
    switch (event.key) {
      case "ArrowLeft":
        target = firstEnabled(addDays(date, -1), -1, 42)
        break
      case "ArrowRight":
        target = firstEnabled(addDays(date, 1), 1, 42)
        break
      case "ArrowUp":
        target = firstEnabled(addDays(date, -DAYS_IN_WEEK), -DAYS_IN_WEEK, 6)
        break
      case "ArrowDown":
        target = firstEnabled(addDays(date, DAYS_IN_WEEK), DAYS_IN_WEEK, 6)
        break
      case "Home":
        target = firstEnabled(addDays(date, -offsetInWeek), 1, DAYS_IN_WEEK)
        break
      case "End":
        target = firstEnabled(addDays(date, DAYS_IN_WEEK - 1 - offsetInWeek), -1, DAYS_IN_WEEK)
        break
      case "PageUp":
        target = firstEnabled(addMonthsClamped(date, event.shiftKey ? -12 : -1), 1, 31)
        break
      case "PageDown":
        target = firstEnabled(addMonthsClamped(date, event.shiftKey ? 12 : 1), 1, 31)
        break
      default:
        return
    }
    event.preventDefault()
    if (target !== null) moveFocusTo(target)
  }

  function nextValue(date: Date): CalendarValue {
    if (mode === "multiple") {
      const current = asDates(currentValue)
      return current.some((entry) => isSameDay(entry, date))
        ? current.filter((entry) => !isSameDay(entry, date))
        : [...current, date]
    }
    if (mode === "range") {
      const open = asRange(currentValue)
      if (open === null || open.to !== undefined) return { from: date }
      const anchor = startOfDay(open.from)
      return date < anchor ? { from: date, to: anchor } : { from: anchor, to: date }
    }
    return asDates(currentValue).some((entry) => isSameDay(entry, date)) ? null : date
  }

  function selectDay(date: Date) {
    const next = nextValue(date)
    if (!isValueControlled) setInternalValue(next)
    onValueChange?.(next)
  }

  return (
    <div
      {...props}
      className={cn(
        "mx-auto flex w-full flex-col font-sans text-foreground",
        size === "compact" ? "max-w-70" : "max-w-[calc(var(--tap-min)*7)]",
        className
      )}
      data-size={size}
      data-slot="calendar"
    >
      <div
        className="flex h-[56px] w-full shrink-0 items-center justify-between"
        data-slot="calendar-header"
      >
        <button
          aria-label={previousMonthLabel ?? stepLabels.previous}
          className={STEP_CLASSES}
          data-slot="calendar-previous"
          onClick={() => stepMonth(-1)}
          type="button"
        >
          <Icon name="chevron_left" />
        </button>
        <div
          className="flex-1 text-center text-[length:var(--text-lg)] leading-[var(--leading-22)] font-medium"
          data-slot="calendar-title"
          id={titleId}
        >
          {titleFormat.format(visibleMonth)}
        </div>
        <button
          aria-label={nextMonthLabel ?? stepLabels.next}
          className={STEP_CLASSES}
          data-slot="calendar-next"
          onClick={() => stepMonth(1)}
          type="button"
        >
          <Icon name="chevron_right" />
        </button>
      </div>
      <span aria-live="polite" className="sr-only" role="status">
        {monthAnnouncement}
      </span>
      <table
        aria-labelledby={titleId}
        aria-multiselectable={mode === "single" ? undefined : true}
        className="w-full max-w-[calc(var(--tap-min)*7)] border-collapse"
        data-slot="calendar-grid"
        role="grid"
      >
        <thead>
          <tr>
            {weekdays.map((label) => (
              <th
                className="h-[var(--leading-24)] p-0 text-[length:var(--text-xs)] leading-[var(--leading-24)] font-normal text-muted-foreground"
                data-slot="calendar-weekday"
                key={label}
                scope="col"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr data-slot="calendar-week" key={dayKey(week[0])}>
              {week.map((date) => {
                const flags = dayFlags(date, mode, currentValue)
                const key = dayKey(date)
                return (
                  <td
                    aria-selected={flags.selected ? true : undefined}
                    className={cn("p-0", rangeBandClass(flags, rangeClosed))}
                    key={key}
                    role="gridcell"
                  >
                    <button
                      aria-current={isSameDay(date, today) ? "date" : undefined}
                      aria-label={dayFormat.format(date)}
                      className={cn(DAY_CLASSES, size === "compact" && "size-10")}
                      data-outside={isSameMonth(date, visibleMonth) ? undefined : ""}
                      data-range-end={flags.rangeEnd ? "" : undefined}
                      data-range-middle={flags.rangeMiddle ? "" : undefined}
                      data-range-start={flags.rangeStart ? "" : undefined}
                      data-slot="calendar-day"
                      disabled={isDisabled(date)}
                      onClick={() => selectDay(date)}
                      onFocus={() => setFocusedDate(date)}
                      onKeyDown={(event) => handleDayKeyDown(event, date)}
                      ref={(node) => {
                        if (node) dayNodes.current.set(key, node)
                        else dayNodes.current.delete(key)
                      }}
                      tabIndex={tabbable !== null && isSameDay(date, tabbable) ? 0 : -1}
                      type="button"
                    >
                      {date.getDate()}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
