import { cn } from "@/registry/design-system/lib/utils"

import "./time-picker-dialog.css"

import divider from "./assets/Line_12_112.svg"
import meridiemSelected from "./assets/Sliderule13.svg"
import meridiemNext from "./assets/Sliderule14.svg"
import hourRow1 from "./assets/Sliderule5.svg"
import hourRow2 from "./assets/Sliderule4.svg"
import hourRow3 from "./assets/Sliderule3.svg"
import hourSelected from "./assets/Sliderule1.svg"
import hourRow5 from "./assets/Sliderule.svg"
import hourRow6 from "./assets/Sliderule0.svg"
import hourRow7 from "./assets/Sliderule2.svg"
import minuteRow1 from "./assets/Sliderule12.svg"
import minuteRow2 from "./assets/Sliderule10.svg"
import minuteRow3 from "./assets/Sliderule8.svg"
import minuteSelected from "./assets/Sliderule6.svg"
import minuteRow5 from "./assets/Sliderule7.svg"
import minuteRow6 from "./assets/Sliderule9.svg"
import minuteRow7 from "./assets/Sliderule11.svg"

const timePickerDialogTypes = ["normal"] as const
const timePickerDialogCounts = ["2"] as const

type TimePickerDialogType = (typeof timePickerDialogTypes)[number]
type TimePickerDialogCount = (typeof timePickerDialogCounts)[number]

export interface TimePickerDialogProps {
  /** Pixso ButtonGroup 变体：仅导出的 normal。 */
  类型?: TimePickerDialogType
  /** Pixso ButtonGroup 变体：仅导出的 2。 */
  个数?: TimePickerDialogCount
}

const meridiemRows = [null, null, null, meridiemSelected, meridiemNext, null, null] as const
const hourRows = [hourRow1, hourRow2, hourRow3, hourSelected, hourRow5, hourRow6, hourRow7] as const
const minuteRows = [
  minuteRow1,
  minuteRow2,
  minuteRow3,
  minuteSelected,
  minuteRow5,
  minuteRow6,
  minuteRow7,
] as const
const timeColumns = [meridiemRows, minuteRows, hourRows] as const

function TimePickerDialog({ 类型: type = "normal", 个数: count = "2" }: TimePickerDialogProps) {
  return (
    <section
      aria-label="Time picker dialog"
      className="hm-time-picker-dialog"
      data-button-count={count}
      data-button-group-type={type}
    >
      <div className="hm-time-picker-dialog__wheels" role="group" aria-label="Time options">
        <span aria-hidden="true" className="hm-time-picker-dialog__selection-band" />
        {timeColumns.map((rows, columnIndex) => (
          <div
            className={cn("hm-time-picker-dialog__wheel", `hm-time-picker-dialog__wheel--${columnIndex}`)}
            key={columnIndex}
            role="listbox"
          >
            {rows.map((src, rowIndex) =>
              src ? (
                <img
                  alt=""
                  aria-selected={rowIndex === 3}
                  className={cn(
                    "hm-time-picker-dialog__option",
                    rowIndex === 3 && "hm-time-picker-dialog__option--selected",
                  )}
                  key={src}
                  role="option"
                  src={src}
                />
              ) : (
                <span aria-hidden="true" className="hm-time-picker-dialog__empty-option" key={rowIndex} />
              ),
            )}
          </div>
        ))}
      </div>

      <footer className="hm-time-picker-dialog__actions">
        <button className="hm-time-picker-dialog__action" type="button">
          Cancel
        </button>
        <img alt="" aria-hidden="true" className="hm-time-picker-dialog__action-divider" src={divider} />
        <button className="hm-time-picker-dialog__action" type="button">
          OK
        </button>
      </footer>
    </section>
  )
}

export { TimePickerDialog, timePickerDialogCounts, timePickerDialogTypes }
export type { TimePickerDialogCount, TimePickerDialogType }
