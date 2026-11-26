import { useCallback, useEffect, useRef } from "react"
import type { ChangeEvent, ComponentProps } from "react"
import { cva } from "class-variance-authority"

import { cn } from "../lib/utils"
import { useFieldControl } from "./field"

const checkboxClasses = [
  "block size-6 shrink-0 cursor-pointer appearance-none rounded-[var(--radius-12)] outline-none select-none md6:rounded-[var(--radius-6)]",
  "border border-(--harmony-icon-tertiary) bg-transparent",
  "checked:border-transparent checked:bg-primary",
  "indeterminate:border-transparent indeterminate:bg-primary",
  "transition-colors duration-[calc(var(--motion-duration-fast)*var(--motion-scale))]",
  "hover:bg-[linear-gradient(var(--harmony-interactive-hover),var(--harmony-interactive-hover))]",
  "active:bg-[linear-gradient(var(--harmony-interactive-pressed),var(--harmony-interactive-pressed))]",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-2 md6:focus-visible:outline-1",
  "disabled:pointer-events-none disabled:opacity-40",
  "aria-invalid:shadow-[inset_0_0_0_2px_var(--destructive)]",
  "relative before:absolute before:content-[''] before:tap-extend-[11px]",
  "after:absolute after:inset-0 after:m-auto after:hidden after:content-['']",
  "[&:checked:not(:indeterminate)]:after:block [&:checked:not(:indeterminate)]:after:h-[7px] [&:checked:not(:indeterminate)]:after:w-[11px] [&:checked:not(:indeterminate)]:after:-translate-y-[1.4px] [&:checked:not(:indeterminate)]:after:rotate-[-45deg] [&:checked:not(:indeterminate)]:after:border-b-2 [&:checked:not(:indeterminate)]:after:border-l-2 [&:checked:not(:indeterminate)]:after:border-(--harmony-font-on-primary)",
  "indeterminate:after:block indeterminate:after:h-[2px] indeterminate:after:w-[10px] indeterminate:after:rounded-full indeterminate:after:bg-(--harmony-font-on-primary)",
].join(" ")

export interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  indeterminate?: boolean
}

export function Checkbox({
  className,
  indeterminate = false,
  onChange,
  onCheckedChange,
  ref,
  ...props
}: CheckboxProps) {
  const control = useFieldControl()
  const innerRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate
  }, [indeterminate])

  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      innerRef.current = node
      if (typeof ref === "function") {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    },
    [ref]
  )

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onCheckedChange?.(event.target.checked)
    onChange?.(event)
  }

  return (
    // eslint-disable-next-line hos7/no-fixed-canvas-cards -- the 10x2 is the indeterminate dash drawn on ::after, not a container. The rule already draws this distinction and only draws it at 1px: `fixedOver1px` exempts a hairline because "there is nothing to reflow", and a dash that holds no text and grows with nothing is the same category one size up. Green here is a judgement, not the blind spot RV-197 closed.
    <input
      className={cn(checkboxClasses, className)}
      data-slot="checkbox"
      type="checkbox"
      {...control}
      onChange={handleChange}
      ref={setRefs}
      {...props}
    />
  )
}

const checkboxGroupVariants = cva(
  [
    "flex w-full cursor-pointer items-center gap-3 rounded-[var(--radius-8)] px-3 select-none",
    "[font-family:HarmonyHeiTi] text-[length:var(--text-sm)] font-normal text-(--harmony-font-primary)",
    "transition-colors duration-[calc(var(--motion-duration-fast)*var(--motion-scale))]",
    "hover:bg-(--harmony-comp-background-tertiary) active:bg-(--harmony-interactive-click)",
    "has-[:disabled]:pointer-events-none has-[:disabled]:opacity-40",
  ].join(" "),
  {
    variants: {
      singleline: {
        false: "py-3 leading-[var(--leading-19)]",
        true: "h-12 py-0 leading-[var(--leading-48)] whitespace-nowrap",
      },
    },
    defaultVariants: {
      singleline: false,
    },
  }
)

export interface CheckboxGroupProps extends ComponentProps<"label"> {
  singleline?: boolean
}

export function CheckboxGroup({ className, singleline = false, ...props }: CheckboxGroupProps) {
  return (
    <label
      className={cn(checkboxGroupVariants({ singleline }), className)}
      data-slot="checkbox-group"
      {...props}
    />
  )
}
