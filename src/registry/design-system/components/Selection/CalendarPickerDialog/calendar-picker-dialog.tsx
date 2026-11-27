import { useMemo, useState } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./calendar-picker-dialog.css"

const weekdayLabels = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const
const fallbackDate = new Date(2026, 4, 1)

export interface CalendarPickerDialogProps {
  /** 当前所选日期；设计稿当前状态为 2026-05-01。 */
  日期?: Date
  /** 非受控模式的初始日期。 */
  默认日期?: Date
  /** 日期选中变化回调。 */
  on日期变化?: (date: Date) => void
  /** Pixso ButtonGroup 文本覆盖：Cancel。 */
  取消文案?: string
  /** Pixso ButtonGroup 文本覆盖：Confirm。 */
  确认文案?: string
  onCancel?: () => void
  onConfirm?: (date: Date) => void
  className?: string
}

interface CalendarDay {
  date: Date
  inCurrentMonth: boolean
}

function createDate(year: number, month: number, date: number) {
  return new Date(year, month, date)
}

function sameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

function getCalendarDays(viewDate: Date): CalendarDay[] {
  const firstOfMonth = createDate(viewDate.getFullYear(), viewDate.getMonth(), 1)
  const firstVisibleDay = createDate(
    viewDate.getFullYear(),
    viewDate.getMonth(),
    1 - firstOfMonth.getDay(),
  )

  return Array.from({ length: 42 }, (_, index) => {
    const date = createDate(
      firstVisibleDay.getFullYear(),
      firstVisibleDay.getMonth(),
      firstVisibleDay.getDate() + index,
    )

    return {
      date,
      inCurrentMonth: date.getMonth() === viewDate.getMonth(),
    }
  })
}

function formatMonthTitle(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date)
}

function CalendarPickerDialog({
  日期: controlledDate,
  默认日期 = fallbackDate,
  on日期变化,
  取消文案 = "Cancel",
  确认文案 = "Confirm",
  onCancel,
  onConfirm,
  className,
}: CalendarPickerDialogProps) {
  const [internalDate, setInternalDate] = useState(默认日期)
  const [viewDate, setViewDate] = useState(() =>
    createDate(默认日期.getFullYear(), 默认日期.getMonth(), 1),
  )
  const selectedDate = controlledDate ?? internalDate
  const calendarDays = useMemo(() => getCalendarDays(viewDate), [viewDate])

  const changeMonth = (offset: number) => {
    setViewDate((current) => createDate(current.getFullYear(), current.getMonth() + offset, 1))
  }

  const selectDate = (date: Date) => {
    if (!controlledDate) {
      setInternalDate(date)
    }

    setViewDate(createDate(date.getFullYear(), date.getMonth(), 1))
    on日期变化?.(date)
  }

  return (
    <section
      aria-label="Calendar picker dialog"
      className={cn("hm-calendar-picker-dialog", className)}
    >
      <div className="hm-calendar-picker-dialog__content">
        <header className="hm-calendar-picker-dialog__header">
          <div className="hm-calendar-picker-dialog__navigation" aria-label="Previous month controls">
            <button
              aria-label="Previous year"
              className="hm-calendar-picker-dialog__navigation-button"
              onClick={() => changeMonth(-12)}
              type="button"
            >
              <HMSymbolIcon name="chevron_left_2" size={20} />
            </button>
            <button
              aria-label="Previous month"
              className="hm-calendar-picker-dialog__navigation-button"
              onClick={() => changeMonth(-1)}
              type="button"
            >
              <HMSymbolIcon name="chevron_left" size={20} />
            </button>
          </div>

          <h2 className="hm-calendar-picker-dialog__month-title">{formatMonthTitle(viewDate)}</h2>

          <div className="hm-calendar-picker-dialog__navigation" aria-label="Next month controls">
            <button
              aria-label="Next month"
              className="hm-calendar-picker-dialog__navigation-button"
              onClick={() => changeMonth(1)}
              type="button"
            >
              <HMSymbolIcon name="chevron_right" size={20} />
            </button>
            <button
              aria-label="Next year"
              className="hm-calendar-picker-dialog__navigation-button"
              onClick={() => changeMonth(12)}
              type="button"
            >
              <HMSymbolIcon name="chevron_right" size={20} />
              <HMSymbolIcon className="hm-calendar-picker-dialog__double-chevron" name="chevron_right" size={20} />
            </button>
          </div>
        </header>

        <div className="hm-calendar-picker-dialog__calendar" role="grid" aria-label={formatMonthTitle(viewDate)}>
          {weekdayLabels.map((weekday) => (
            <span className="hm-calendar-picker-dialog__weekday" key={weekday} role="columnheader">
              {weekday}
            </span>
          ))}
          {calendarDays.map(({ date, inCurrentMonth }) => {
            const selected = sameDay(date, selectedDate)

            return (
              <button
                aria-label={date.toLocaleDateString("en-US", { dateStyle: "full" })}
                aria-selected={selected}
                className={cn(
                  "hm-calendar-picker-dialog__day",
                  !inCurrentMonth && "hm-calendar-picker-dialog__day--outside-month",
                  selected && "hm-calendar-picker-dialog__day--selected",
                )}
                key={date.toISOString()}
                onClick={() => selectDate(date)}
                role="gridcell"
                type="button"
              >
                {date.getDate()}
              </button>
            )
          })}
        </div>
      </div>

      <footer className="hm-calendar-picker-dialog__actions">
        <button className="hm-calendar-picker-dialog__action" onClick={onCancel} type="button">
          {取消文案}
        </button>
        <span aria-hidden="true" className="hm-calendar-picker-dialog__action-divider" />
        <button
          className="hm-calendar-picker-dialog__action"
          onClick={() => onConfirm?.(selectedDate)}
          type="button"
        >
          {确认文案}
        </button>
      </footer>
    </section>
  )
}

export { CalendarPickerDialog }
