/* eslint-disable react-refresh/only-export-components */
import { Divider } from "@/registry/design-system/components/Views/Divider"
import { cn } from "@/registry/design-system/lib/utils"

import { Picker, pickerTypes, type PickerType, type PickerProps } from "./picker"

const pickerDialogStates = ["open", "closed"] as const

type PickerDialogState = (typeof pickerDialogStates)[number]

interface PickerDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title?: string
  类型?: PickerType
  columns?: PickerProps["columns"]
  onConfirm?: () => void
  onCancel?: () => void
  confirmLabel?: string
  cancelLabel?: string
  className?: string
}

function PickerDialog({
  open = false,
  onOpenChange,
  title = "Select",
  类型: type = "Time",
  columns,
  onConfirm,
  onCancel,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  className,
}: PickerDialogProps) {
  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    }
    if (onOpenChange) {
      onOpenChange(false)
    }
  }

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm()
    }
    if (onOpenChange) {
      onOpenChange(false)
    }
  }

  if (!open) {
    return null
  }

  return (
    <div
      className={cn("picker-dialog", className)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="picker-dialog-title"
      data-open={open}
    >
      <div className="picker-dialog__backdrop" onClick={handleCancel} />

      <div className="picker-dialog__content">
        <div className="picker-dialog__title" id="picker-dialog-title">
          {title}
        </div>

        <div className="picker-dialog__picker-container">
          <Picker 类型={type} columns={columns} />
        </div>

        <div className="picker-dialog__button-group">
          <button
            className="picker-dialog__button picker-dialog__button--cancel"
            onClick={handleCancel}
            aria-label={cancelLabel}
          >
            {cancelLabel}
          </button>
          <Divider
            方向="vertical"
            尺寸="0.5"
            className="picker-dialog__divider"
            aria-hidden="true"
          />
          <button
            className="picker-dialog__button picker-dialog__button--confirm"
            onClick={handleConfirm}
            aria-label={confirmLabel}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export { PickerDialog, pickerDialogStates, pickerTypes }
export type { PickerDialogProps, PickerDialogState }
