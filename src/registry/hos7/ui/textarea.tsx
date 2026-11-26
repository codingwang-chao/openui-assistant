import { cva } from "class-variance-authority"
import { useCallback, useEffect, useRef } from "react"
import type { ChangeEvent, ComponentProps } from "react"

import { useInteractionModality } from "../lib/interaction-modality"
import { washMotion } from "../lib/motion"
import { cn } from "../lib/utils"
import { useFieldControl } from "./field"

const textareaVariants = cva(
  [
    "block w-full appearance-none resize-none outline-none",
    "text-[length:var(--text-base)] leading-[var(--leading-21)] text-foreground caret-(--harmony-brand)",
    "placeholder:text-muted-foreground",
    "[html[data-interaction-modality=keyboard]_&:focus-visible]:shadow-[inset_0_0_0_2px_var(--ring)]",
    "aria-invalid:shadow-[inset_0_0_0_2px_var(--destructive)]",
    "[html[data-interaction-modality=keyboard]_&[aria-invalid=true]:focus-visible]:shadow-[inset_0_0_0_2px_var(--destructive)]",
    "disabled:pointer-events-none disabled:opacity-40",
    washMotion,
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "rounded-[var(--radius-24)] p-[var(--sp-4)]",
          "bg-(--harmony-comp-background-tertiary)",
          "hover:bg-[linear-gradient(var(--harmony-interactive-hover),var(--harmony-interactive-hover))]",
        ].join(" "),
        plain: "rounded-none bg-transparent p-0",
      },
      autoResize: {
        false: "h-[135px]",
        true: "min-h-[135px] [field-sizing:content]",
      },
      width: {
        cap: "",
        full: "",
      },
    },
    compoundVariants: [
      { variant: "default", width: "cap", class: "max-w-[250px]" },
      {
        variant: "plain",
        autoResize: false,
        class: "h-auto min-h-[135px]",
      },
    ],
    defaultVariants: {
      autoResize: false,
      variant: "default",
      width: "full",
    },
  }
)

export interface TextareaProps extends Omit<ComponentProps<"textarea">, "rows"> {
  onValueChange?: (value: string) => void
  autoResize?: boolean
  width?: "cap" | "full"
  variant?: "default" | "plain"
}

const supportsFieldSizing =
  typeof CSS !== "undefined" &&
  typeof CSS.supports === "function" &&
  CSS.supports("field-sizing", "content")

export function Textarea({
  autoResize = false,
  className,
  onChange,
  onValueChange,
  ref,
  value,
  variant,
  width,
  ...props
}: TextareaProps) {
  useInteractionModality()
  const control = useFieldControl()

  const innerRef = useRef<HTMLTextAreaElement | null>(null)
  const setRefs = useCallback(
    (element: HTMLTextAreaElement | null) => {
      innerRef.current = element
      if (typeof ref === "function") ref(element)
      else if (ref) ref.current = element
    },
    [ref]
  )

  const grow = useCallback(() => {
    const element = innerRef.current
    if (!element) return
    element.style.height = "auto"
    element.style.height = `${element.scrollHeight}px`
  }, [])

  useEffect(() => {
    if (!autoResize || supportsFieldSizing) return
    grow()
  }, [autoResize, value, grow])

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    if (autoResize && !supportsFieldSizing) grow()
    onValueChange?.(event.target.value)
    onChange?.(event)
  }

  return (
    <textarea
      className={cn(textareaVariants({ autoResize, variant, width }), className)}
      data-slot="textarea"
      {...control}
      onChange={handleChange}
      ref={setRefs}
      value={value}
      {...props}
    />
  )
}

export { textareaVariants }
