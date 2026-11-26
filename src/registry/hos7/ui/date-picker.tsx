import { useMemo, useState } from "react"
import type { ComponentProps, ReactNode } from "react"

import { localeEntry, useResolvedLocale } from "../lib/locale"
import { CAPSULE_INLINE_START, capsuleSurface } from "../lib/surfaces"
import { cn } from "../lib/utils"
import { Calendar, type CalendarValue } from "./calendar"
import { useFieldControl } from "./field"
import { Icon } from "./icon"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet"

const STRINGS = {
  en: { selectDate: "Select date", close: "Close" },
  zh: {
    selectDate: String.fromCodePoint(0x9009, 0x62e9, 0x65e5, 0x671f),
    close: String.fromCodePoint(0x5173, 0x95ed),
  },
} as const satisfies Record<string, { selectDate: string; close: string }>

function formValue(date: Date | null): string {
  if (date === null) return ""
  const year = String(date.getFullYear()).padStart(4, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export interface DatePickerProps
  extends Omit<ComponentProps<"button">, "children" | "defaultValue" | "title" | "value"> {
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  placeholder?: ReactNode
  title?: ReactNode
  filled?: boolean
  disabled?: boolean
  name?: string
  locale?: Intl.LocalesArgument
  defaultMonth?: Date
  weekStartsOn?: number
  dateDisabled?: (date: Date) => boolean
  previousMonthLabel?: string
  nextMonthLabel?: string
}

export function DatePicker({
  className,
  dateDisabled,
  defaultMonth,
  defaultOpen = false,
  defaultValue,
  disabled = false,
  filled = false,
  locale,
  name,
  nextMonthLabel,
  onOpenChange,
  onValueChange,
  open,
  placeholder,
  previousMonthLabel,
  title,
  value,
  weekStartsOn = 1,
  ...props
}: DatePickerProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState<Date | null>(defaultValue ?? null)
  const resolvedValue = value !== undefined ? value : uncontrolledValue
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const resolvedOpen = open ?? uncontrolledOpen
  const resolvedLocale = useResolvedLocale(locale)
  const words = localeEntry(STRINGS, resolvedLocale)
  const control = useFieldControl()
  const dateFormat = useMemo(
    () => new Intl.DateTimeFormat(resolvedLocale, { dateStyle: "medium" }),
    [resolvedLocale],
  )

  function setOpen(next: boolean) {
    if (open === undefined) setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  function selectDate(next: CalendarValue) {
    if (next !== null && !(next instanceof Date)) return
    if (value === undefined) setUncontrolledValue(next)
    onValueChange?.(next)
    if (next instanceof Date) setOpen(false)
  }

  return (
    <Sheet detents={["content"]} onOpenChange={setOpen} open={resolvedOpen}>
      {name === undefined ? null : (
        <input disabled={disabled} name={name} type="hidden" value={formValue(resolvedValue)} />
      )}
      <SheetTrigger
        aria-label={
          control === null && props["aria-label"] === undefined && props["aria-labelledby"] === undefined
            ? words.selectDate
            : undefined
        }
        className={cn(
          "relative flex min-h-12 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-24)] pr-3 select-none",
          "before:absolute before:content-[''] before:inset-x-0 before:tap-extend-y-[0px]",
          "text-[length:var(--text-base)] leading-[var(--leading-21)]",
          CAPSULE_INLINE_START,
          capsuleSurface,
          !filled && "bg-transparent",
          className,
        )}
        data-slot="date-picker-trigger"
        disabled={disabled}
        type="button"
        {...control}
        {...props}
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-left",
            resolvedValue === null && "text-muted-foreground",
          )}
          data-slot="date-picker-value"
        >
          {resolvedValue === null
            ? placeholder === undefined
              ? words.selectDate
              : placeholder
            : dateFormat.format(resolvedValue)}
        </span>
        <Icon data-icon="inline-end" name="calendar" size={16} />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{title === undefined ? words.selectDate : title}</SheetTitle>
          <SheetClose aria-label={words.close} />
        </SheetHeader>
        <div className="pb-4" data-slot="date-picker-content">
          <Calendar
            dateDisabled={dateDisabled}
            defaultMonth={defaultMonth}
            locale={locale}
            mode="single"
            nextMonthLabel={nextMonthLabel}
            onValueChange={selectDate}
            previousMonthLabel={previousMonthLabel}
            value={resolvedValue}
            weekStartsOn={weekStartsOn}
          />
        </div>
      </SheetContent>
    </Sheet>
  )
}
