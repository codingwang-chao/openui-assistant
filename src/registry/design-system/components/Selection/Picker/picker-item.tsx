import { cn } from "@/registry/design-system/lib/utils"

const pickerItemTypes = ["Mini", "Small", "Medium"] as const

type PickerItemType = (typeof pickerItemTypes)[number]

interface PickerItemProps extends React.HTMLAttributes<HTMLDivElement> {
  类型?: PickerItemType
  selected?: boolean
  children?: React.ReactNode
}

function PickerItem({
  类型: type = "Mini",
  selected = false,
  children,
  className,
  ...props
}: PickerItemProps) {
  const heightMap = {
    Mini: 36,
    Small: 36,
    Medium: 56,
  }

  const height = heightMap[type]

  return (
    <div
      className={cn(
        "picker-item",
        `picker-item--${type.toLowerCase()}`,
        selected && "picker-item--selected",
        className
      )}
      style={{ height }}
      data-type={type}
      data-selected={selected}
      {...props}
    >
      <span className="picker-item__text">{children}</span>
    </div>
  )
}

export { PickerItem, pickerItemTypes }
export type { PickerItemProps, PickerItemType }