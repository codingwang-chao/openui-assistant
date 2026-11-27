/* eslint-disable react-hooks/set-state-in-effect, react-refresh/only-export-components */
import type { HTMLAttributes } from "react"
import { useEffect, useState } from "react"

import { PickerColumn, pickerTypes } from "@/registry/design-system/components/Selection/Picker"
import type { PickerType } from "@/registry/design-system/components/Selection/Picker"
import { Divider } from "@/registry/design-system/components/Views/Divider"
import { cn } from "@/registry/design-system/lib/utils"

import type { FloatingPickerDialogOpacity } from "./floating-picker-dialog.constants"
import "./floating-picker-dialog.css"

interface FloatingPickerDialogColumn {
  items: string[]
  selectedIndex?: number
  titleValues?: string[]
}

const floatingPickerDialogButtonGroupTypes = [
  "normal",
  "emphasize",
  "emphasize-port",
] as const
type FloatingPickerDialogButtonGroupType =
  (typeof floatingPickerDialogButtonGroupTypes)[number]

const floatingPickerDialogButtonGroupCounts = [1, 2, 3] as const
type FloatingPickerDialogButtonGroupCount =
  (typeof floatingPickerDialogButtonGroupCounts)[number]

interface FloatingPickerDialogProps extends HTMLAttributes<HTMLDivElement> {
  通透度?: FloatingPickerDialogOpacity
  类型?: PickerType
  ButtonGroup类型?: FloatingPickerDialogButtonGroupType
  ButtonGroup个数?: FloatingPickerDialogButtonGroupCount
  标题?: string
  columns?: FloatingPickerDialogColumn[]
  selectedIndices?: number[]
  defaultSelectedIndices?: number[]
  onSelectedIndicesChange?: (selectedIndices: number[], values: string[]) => void
  按钮文案?: string
  取消文案?: string
  确认文案?: string
  onCancel?: () => void
  onConfirm?: (values: string[], selectedIndices: number[]) => void
}

const defaultTitleByType: Record<PickerType, string> = {
  Time: "Friday, July 7, 2025",
  "Year with date": "Friday, July 7, 2025",
  "Date with time": "Friday, July 7, 2025",
}

const defaultColumnsByType: Record<PickerType, FloatingPickerDialogColumn[]> = {
  Time: [
    { items: ["AM", "PM"], selectedIndex: 0 },
    { items: ["06", "07", "08", "09", "10"], selectedIndex: 2 },
    { items: ["06", "07", "08", "09", "10"], selectedIndex: 2 },
  ],
  "Year with date": [
    { items: ["2021", "2022", "2023", "2024", "2025"], selectedIndex: 2 },
    { items: ["Sep", "Oct", "Nov", "Dec", "Jan"], selectedIndex: 2 },
    { items: ["15", "16", "17", "18", "19"], selectedIndex: 2 },
  ],
  "Date with time": [
    {
      items: ["July 5", "July 6", "Today", "July 8", "July 9"],
      selectedIndex: 2,
      titleValues: [
        "Saturday, July 5, 2025",
        "Sunday, July 6, 2025",
        "Friday, July 7, 2025",
        "Tuesday, July 8, 2025",
        "Wednesday, July 9, 2025",
      ],
    },
    { items: ["AM", "PM"], selectedIndex: 0 },
    { items: ["06", "07", "08", "09", "10"], selectedIndex: 2 },
    { items: ["06", "07", "08", "09", "10"], selectedIndex: 2 },
  ],
}

function getInitialSelectedIndices(
  columns: FloatingPickerDialogColumn[],
  provided?: number[],
) {
  if (provided?.length) {
    return columns.map((column, index) => provided[index] ?? column.selectedIndex ?? 0)
  }

  return columns.map((column) => column.selectedIndex ?? 0)
}

function getSelectedValues(
  columns: FloatingPickerDialogColumn[],
  selectedIndices: number[],
) {
  return columns.map((column, index) => column.items[selectedIndices[index]] ?? column.items[0] ?? "")
}

function getResolvedTitle(
  columns: FloatingPickerDialogColumn[],
  selectedIndices: number[],
  type: PickerType,
  标题?: string,
) {
  if (标题) {
    return 标题
  }

  const firstColumn = columns[0]
  if (!firstColumn) {
    return ""
  }

  const firstIndex = selectedIndices[0] ?? firstColumn.selectedIndex ?? 0
  return (
    firstColumn.titleValues?.[firstIndex] ??
    defaultTitleByType[type] ??
    firstColumn.items[firstIndex] ??
    firstColumn.items[0] ??
    ""
  )
}

function getColumnClassName(type: PickerType, index: number) {
  return cn(
    "hm-floating-picker-dialog__column",
    `hm-floating-picker-dialog__column--${index + 1}`,
    type === "Date with time" &&
      "hm-floating-picker-dialog__column--date-with-time",
  )
}

function getResolvedButtonGroupCount(
  type: FloatingPickerDialogButtonGroupType,
  count: FloatingPickerDialogButtonGroupCount,
) {
  if (type === "emphasize-port") {
    return count
  }

  return count === 3 ? 2 : count
}

function FloatingPickerDialog({
  通透度: opacity = "标准",
  类型: type = "Time",
  ButtonGroup类型: buttonGroupType = "normal",
  ButtonGroup个数: buttonGroupCount = 2,
  标题,
  columns: providedColumns,
  selectedIndices,
  defaultSelectedIndices,
  onSelectedIndicesChange,
  按钮文案 = "BUTTON",
  取消文案 = "Cancel",
  确认文案 = "OK",
  onCancel,
  onConfirm,
  className,
  ...props
}: FloatingPickerDialogProps) {
  const columns = providedColumns ?? defaultColumnsByType[type]
  const controlled = selectedIndices !== undefined
  const [internalSelectedIndices, setInternalSelectedIndices] = useState(() =>
    getInitialSelectedIndices(columns, defaultSelectedIndices),
  )

  useEffect(() => {
    if (!controlled) {
      setInternalSelectedIndices(getInitialSelectedIndices(columns, defaultSelectedIndices))
    }
  }, [columns, controlled, defaultSelectedIndices])

  const resolvedSelectedIndices = controlled
    ? getInitialSelectedIndices(columns, selectedIndices)
    : internalSelectedIndices
  const selectedValues = getSelectedValues(columns, resolvedSelectedIndices)
  const resolvedTitle = getResolvedTitle(columns, resolvedSelectedIndices, type, 标题)
  const resolvedButtonGroupCount = getResolvedButtonGroupCount(
    buttonGroupType,
    buttonGroupCount,
  )

  const handleColumnSelect = (columnIndex: number, nextIndex: number) => {
    const nextSelectedIndices = resolvedSelectedIndices.map((currentIndex, index) =>
      index === columnIndex ? nextIndex : currentIndex,
    )

    if (!controlled) {
      setInternalSelectedIndices(nextSelectedIndices)
    }

    onSelectedIndicesChange?.(nextSelectedIndices, getSelectedValues(columns, nextSelectedIndices))
  }

  return (
    <div
      className={cn(
        "hm-floating-picker-dialog",
        "hm-material-style-layer-floating-thick-effect-1",
        className,
      )}
      data-opacity={opacity}
      data-button-group-type={buttonGroupType}
      data-button-group-count={resolvedButtonGroupCount}
      {...props}
    >
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-1" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-fill-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-2" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-3" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-4" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-5" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-6" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-7" />
      <div className="hm-material-style-layer hm-material-style-layer-floating-thick-effect-8" />
      <h2 className="hm-floating-picker-dialog__title">{resolvedTitle}</h2>

      <div className="hm-floating-picker-dialog__picker">
        <div className="hm-floating-picker-dialog__selection-band" aria-hidden="true">
          <Divider
            尺寸="0.5"
            颜色="rgba(0, 0, 0, 0.08)"
            className="hm-floating-picker-dialog__selection-divider hm-floating-picker-dialog__selection-divider--top"
          />
          <Divider
            尺寸="0.5"
            颜色="rgba(0, 0, 0, 0.08)"
            className="hm-floating-picker-dialog__selection-divider hm-floating-picker-dialog__selection-divider--bottom"
          />
        </div>
        <div className="hm-floating-picker-dialog__columns" data-picker-type={type}>
          {columns.map((column, index) => (
            <PickerColumn
              key={`${index}-${column.items.join("|")}`}
              className={getColumnClassName(type, index)}
              items={column.items}
              selectedIndex={resolvedSelectedIndices[index] ?? column.selectedIndex ?? 0}
              onSelect={(nextIndex) => handleColumnSelect(index, nextIndex)}
            />
          ))}
        </div>
      </div>

      <div
        className={cn(
          "hm-floating-picker-dialog__actions",
          `hm-floating-picker-dialog__actions--${buttonGroupType}`,
        )}
        data-button-count={resolvedButtonGroupCount}
      >
        {buttonGroupType === "normal" ? (
          <>
            {resolvedButtonGroupCount === 2 ? (
              <>
                <button
                  className="hm-floating-picker-dialog__button hm-floating-picker-dialog__button--text"
                  onClick={onCancel}
                  type="button"
                >
                  {取消文案}
                </button>
                <Divider
                  方向="vertical"
                  尺寸="0.5"
                  颜色="rgba(0, 0, 0, 0.08)"
                  className="hm-floating-picker-dialog__actions-divider"
                  aria-hidden="true"
                />
              </>
            ) : null}
            <button
              className="hm-floating-picker-dialog__button hm-floating-picker-dialog__button--text"
              onClick={() => onConfirm?.(selectedValues, resolvedSelectedIndices)}
              type="button"
            >
              {resolvedButtonGroupCount === 2 ? 确认文案 : 按钮文案}
            </button>
          </>
        ) : null}

        {buttonGroupType === "emphasize" ? (
          <>
            {resolvedButtonGroupCount === 2 ? (
              <button
                className="hm-floating-picker-dialog__button hm-floating-picker-dialog__button--text"
                onClick={onCancel}
                type="button"
              >
                {按钮文案}
              </button>
            ) : null}
            <button
              className="hm-floating-picker-dialog__button hm-floating-picker-dialog__button--primary"
              onClick={() => onConfirm?.(selectedValues, resolvedSelectedIndices)}
              type="button"
            >
              {按钮文案}
            </button>
          </>
        ) : null}

        {buttonGroupType === "emphasize-port" ? (
          <>
            <button
              className="hm-floating-picker-dialog__button hm-floating-picker-dialog__button--primary"
              onClick={() => onConfirm?.(selectedValues, resolvedSelectedIndices)}
              type="button"
            >
              {按钮文案}
            </button>
            {Array.from({ length: resolvedButtonGroupCount - 1 }).map((_, index) => (
              <button
                className="hm-floating-picker-dialog__button hm-floating-picker-dialog__button--text"
                key={index}
                onClick={onCancel}
                type="button"
              >
                {按钮文案}
              </button>
            ))}
          </>
        ) : null}
      </div>
    </div>
  )
}

export {
  FloatingPickerDialog,
  floatingPickerDialogButtonGroupCounts,
  floatingPickerDialogButtonGroupTypes,
  pickerTypes as floatingPickerDialogTypes,
}
export type {
  FloatingPickerDialogButtonGroupCount,
  FloatingPickerDialogButtonGroupType,
  FloatingPickerDialogColumn,
  FloatingPickerDialogProps,
}
