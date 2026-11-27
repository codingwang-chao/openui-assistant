import { cn } from "@/registry/design-system/lib/utils"

import "./text-picker-dialog.css"

import provinceRow1 from "./assets/Sliderule19.svg"
import provinceRow2 from "./assets/Sliderule17.svg"
import provinceRow3 from "./assets/Sliderule15.svg"
import provinceRow4 from "./assets/Sliderule13.svg"
import provinceRow5 from "./assets/Sliderule14.svg"
import provinceRow6 from "./assets/Sliderule16.svg"
import provinceRow7 from "./assets/Sliderule18.svg"
import cityRow1 from "./assets/Sliderule12.svg"
import cityRow2 from "./assets/Sliderule10.svg"
import cityRow3 from "./assets/Sliderule8.svg"
import cityRow4 from "./assets/Sliderule6.svg"
import cityRow5 from "./assets/Sliderule7.svg"
import cityRow6 from "./assets/Sliderule9.svg"
import cityRow7 from "./assets/Sliderule11.svg"
import districtRow1 from "./assets/Sliderule5.svg"
import districtRow2 from "./assets/Sliderule3.svg"
import districtRow3 from "./assets/Sliderule1.svg"
import districtRow4 from "./assets/Sliderule.svg"
import districtRow5 from "./assets/Sliderule0.svg"
import districtRow6 from "./assets/Sliderule2.svg"
import districtRow7 from "./assets/Sliderule4.svg"

const textPickerDialogTypes = ["normal"] as const
const textPickerDialogCounts = ["2"] as const

type TextPickerDialogType = (typeof textPickerDialogTypes)[number]
type TextPickerDialogCount = (typeof textPickerDialogCounts)[number]

export interface TextPickerDialogProps {
  /** Pixso ButtonGroup 变体：仅导出的 normal。 */
  类型?: TextPickerDialogType
  /** Pixso ButtonGroup 变体：仅导出的 2。 */
  个数?: TextPickerDialogCount
}

const pickerTitles = ["省份", "城市", "区县"] as const
const pickerVectorRows = [
  [provinceRow1, provinceRow2, provinceRow3, provinceRow4, provinceRow5, provinceRow6, provinceRow7],
  [cityRow1, cityRow2, cityRow3, cityRow4, cityRow5, cityRow6, cityRow7],
  [districtRow1, districtRow2, districtRow3, districtRow4, districtRow5, districtRow6, districtRow7],
] as const

function TextPickerDialog({ 类型: type = "normal", 个数: count = "2" }: TextPickerDialogProps) {
  return (
    <section
      aria-label="Text picker dialog"
      className="hm-text-picker-dialog"
      data-button-count={count}
      data-button-group-type={type}
    >
      <div className="hm-text-picker-dialog__content">
        <header className="hm-text-picker-dialog__header">
          {pickerTitles.map((title) => (
            <h2 className="hm-text-picker-dialog__title" key={title}>
              {title}
            </h2>
          ))}
        </header>

        <div className="hm-text-picker-dialog__wheels" role="group" aria-label="Location options">
          <span aria-hidden="true" className="hm-text-picker-dialog__selection-band" />
          {pickerVectorRows.map((rows, columnIndex) => (
            <div className="hm-text-picker-dialog__wheel" key={pickerTitles[columnIndex]} role="listbox">
              {rows.map((src, rowIndex) => (
                <img
                  alt=""
                  aria-selected={rowIndex === 3}
                  className={cn(
                    "hm-text-picker-dialog__option",
                    rowIndex === 3 && "hm-text-picker-dialog__option--selected",
                  )}
                  key={src}
                  role="option"
                  src={src}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <footer className="hm-text-picker-dialog__actions">
        <button className="hm-text-picker-dialog__action" type="button">
          Cancel
        </button>
        <span aria-hidden="true" className="hm-text-picker-dialog__action-divider" />
        <button className="hm-text-picker-dialog__action" type="button">
          OK
        </button>
      </footer>
    </section>
  )
}

export { TextPickerDialog, textPickerDialogCounts, textPickerDialogTypes }
export type { TextPickerDialogCount, TextPickerDialogType }
