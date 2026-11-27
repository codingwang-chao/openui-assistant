/* eslint-disable react-refresh/only-export-components */
import { useState, useCallback } from "react"
import { Divider } from "@/registry/design-system/components/Views/Divider"
import { cn } from "@/registry/design-system/lib/utils"

import "./picker.css"

import { PickerColumn, type PickerColumnProps } from "./picker-column"

const pickerTypes = ["Time", "Year with date", "Date with time"] as const

type PickerType = (typeof pickerTypes)[number]

interface PickerProps {
  类型?: PickerType
  columns?: PickerColumnProps[]
  className?: string
}

const defaultColumnsByType: Record<PickerType, PickerColumnProps[]> = {
  Time: [
    { items: ["AM", "PM"] },
    { items: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"] },
    { items: ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59"] },
  ],
  "Year with date": [
    { items: ["2020", "2021", "2022", "2023", "2024", "2025", "2026", "2027", "2028", "2029", "2030"] },
    { items: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] },
    { items: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31"] },
  ],
  "Date with time": [
    { items: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
    { items: ["AM", "PM"] },
    { items: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"] },
    { items: ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59"] },
  ],
}

function Picker({
  类型: type = "Time",
  columns: externalColumns,
  className,
}: PickerProps) {
  const defaultColumns = defaultColumnsByType[type]
  const columns = externalColumns ?? defaultColumns

  // Track selected index per column
  const [selectedIndices, setSelectedIndices] = useState<number[]>(
    () => columns.map((col) => {
      // Default to middle item for better initial UX
      return col.selectedIndex ?? Math.floor(col.items.length / 2)
    })
  )

  const handleColumnSelect = useCallback((colIndex: number, itemIndex: number) => {
    setSelectedIndices((prev) => {
      const next = [...prev]
      next[colIndex] = itemIndex
      return next
    })
  }, [])

  return (
    <div
      className={cn(
        "picker",
        `picker--${type.toLowerCase().replace(/\s+/g, "-")}`,
        className
      )}
      data-type={type}
    >
      <div className="picker__selection-indicator" aria-hidden="true">
        <Divider
          尺寸="0.5"
          className="picker__selection-indicator-divider picker__selection-indicator-divider--top"
        />
        <Divider
          尺寸="0.5"
          className="picker__selection-indicator-divider picker__selection-indicator-divider--bottom"
        />
      </div>
      <div className="picker__columns">
        {columns.map((column, index) => (
          <PickerColumn
            key={index}
            items={column.items}
            selectedIndex={selectedIndices[index]}
            onSelect={(itemIndex) => handleColumnSelect(index, itemIndex)}
            className="picker__column"
          />
        ))}
      </div>
    </div>
  )
}

export { Picker, pickerTypes }
export type { PickerProps, PickerType }
