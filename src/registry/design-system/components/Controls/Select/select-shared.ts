import { useEffect, useId, useRef, useState } from "react"

import type { MenuGroup } from "@/registry/design-system/components/Controls/Menu"

interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

interface UseSelectMenuOptions {
  options?: SelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
}

function useSelectMenu({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select",
  disabled = false,
}: UseSelectMenuOptions) {
  const [open, setOpen] = useState(false)
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? "")
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const interactive = Boolean(options?.length) && !disabled
  const resolvedValue = value ?? uncontrolledValue
  const selectedOption = options?.find((option) => option.value === resolvedValue)
  const label = selectedOption?.label ?? placeholder

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handlePointerDown)

    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [open])

  const menuItems: MenuGroup[] = interactive
    ? [
        {
          菜单项: options!.map((option) => ({
            label: option.label,
            类型: (resolvedValue === option.value ? "with select" : "Normal") as "with select" | "Normal",
            disabled: option.disabled,
            onClick: () => {
              if (option.disabled) {
                return
              }

              if (value === undefined) {
                setUncontrolledValue(option.value)
              }

              onValueChange?.(option.value)
              setOpen(false)
            },
          })),
        },
      ]
    : []

  const toggle = () => {
    if (!interactive) {
      return
    }

    setOpen((current) => !current)
  }

  return {
    interactive,
    label,
    menuId,
    menuItems,
    open,
    rootRef,
    toggle,
  }
}

export { useSelectMenu }
export type { SelectOption, UseSelectMenuOptions }
