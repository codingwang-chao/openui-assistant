import { cva } from "class-variance-authority"
import { createContext, useContext } from "react"
import type { ChangeEvent, ComponentProps, MouseEvent } from "react"

import { useInteractionModality } from "../lib/interaction-modality"
import { washMotion } from "../lib/motion"
import { cn } from "../lib/utils"
import { useFieldControl } from "./field"

const pillBox = [
  "h-10 rounded-[var(--radius-24)] py-2 pr-1 pl-4",
  "bg-(--harmony-comp-background-tertiary)",
  "hover:bg-[linear-gradient(var(--harmony-interactive-hover),var(--harmony-interactive-hover))]",
  "border-2 border-transparent",
].join(" ")

const lineBox = [
  "h-12 rounded-none p-0",
  "bg-transparent hover:bg-(--harmony-comp-background-tertiary)",
  "border-[0.5px] border-transparent border-b-(--harmony-comp-divider)",
  "aria-invalid:border-[1px] aria-invalid:border-b-(--destructive)",
  "[html[data-interaction-modality=pointer]_&:focus]:border-b-(--input-harmony-rule-focus)",
  "[html[data-interaction-modality=pointer]_&[aria-invalid=true]:focus]:border-b-(--destructive)",
].join(" ")

const plainBox = [
  "h-auto rounded-none border-0 bg-transparent p-0",
].join(" ")

const inputBoxVariants = cva(
  [
    "w-full gap-2",
    "text-[length:var(--text-base)] leading-[var(--leading-21)] text-foreground",
    washMotion,
  ].join(" "),
  {
    variants: {
      variant: {
        default: pillBox,
        line: lineBox,
        plain: plainBox,
      },
      spacing: {
        none: "",
        comfortable: "",
      },
      width: {
        cap: "",
        full: "",
      },
    },
    compoundVariants: [
      { variant: "line", spacing: "comfortable", className: "box-content py-1" },
      { variant: "default", width: "cap", className: "max-w-[250px]" },
    ],
    defaultVariants: { spacing: "none", variant: "default", width: "full" },
  }
)

const inputControlVariants = cva(
  [
    "block appearance-none outline-none",
    "caret-(--harmony-brand) placeholder:text-muted-foreground",
    "disabled:pointer-events-none disabled:opacity-40",
    "relative before:absolute before:content-[''] before:inset-x-0 before:tap-extend-y-[4px]",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "[html[data-interaction-modality=keyboard]_&:focus-visible]:shadow-[inset_0_0_0_2px_var(--ring)]",
          "aria-invalid:shadow-[inset_0_0_0_2px_var(--destructive)]",
          "[html[data-interaction-modality=keyboard]_&[aria-invalid=true]:focus-visible]:shadow-[inset_0_0_0_2px_var(--destructive)]",
        ].join(" "),
        line: "[html[data-interaction-modality=keyboard]_&:focus-visible]:shadow-[inset_0_0_0_2px_var(--ring)]",
        plain:
          "[html[data-interaction-modality=keyboard]_&:focus-visible]:outline-2 [html[data-interaction-modality=keyboard]_&:focus-visible]:outline-offset-2 [html[data-interaction-modality=keyboard]_&:focus-visible]:outline-solid [html[data-interaction-modality=keyboard]_&:focus-visible]:outline-ring",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

const bareClasses = [
  "min-w-0 flex-1 appearance-none bg-transparent outline-none",
  "text-[length:var(--text-base)] leading-[var(--leading-21)] text-foreground caret-(--harmony-brand)",
  "placeholder:text-muted-foreground",
].join(" ")

const groupExtras = cn(
  [
    "flex cursor-text items-center",
    "[html[data-interaction-modality=keyboard]_&]:focus-within:shadow-[inset_0_0_0_2px_var(--ring)]",
    "has-[[aria-invalid=true]]:shadow-[inset_0_0_0_2px_var(--destructive)]",
    "[html[data-interaction-modality=keyboard]_&]:has-[[aria-invalid=true]]:focus-within:shadow-[inset_0_0_0_2px_var(--destructive)]",
    "has-[:disabled]:pointer-events-none has-[:disabled]:opacity-40",
    "relative before:absolute before:content-[''] before:inset-x-0 before:tap-extend-y-[4px]",
    "[&>*]:relative",
  ].join(" ")
)

const InputGroupContext = createContext(false)

export interface InputProps
  extends Omit<
    ComponentProps<"input">,
    "aria-invalid" | "defaultValue" | "size" | "type" | "value" | "width"
  > {
  type?: "text" | "email" | "password" | "search" | "tel" | "url"
  variant?: "default" | "line" | "plain"
  spacing?: "none" | "comfortable"
  width?: "cap" | "full"
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  "aria-invalid"?: boolean
}

export function Input({
  className,
  onChange,
  onValueChange,
  spacing,
  type = "text",
  variant,
  width,
  ...props
}: InputProps) {
  const inGroup = useContext(InputGroupContext)
  const control = useFieldControl()
  useInteractionModality()

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onValueChange?.(event.target.value)
    onChange?.(event)
  }

  return (
    <input
      className={cn(
        inGroup
          ? bareClasses
          : cn(inputBoxVariants({ spacing, variant, width }), inputControlVariants({ variant })),
        className
      )}
      data-slot="input"
      type={type}
      {...control}
      onChange={handleChange}
      {...props}
    />
  )
}

export interface InputGroupProps extends ComponentProps<"div"> {
  width?: "cap" | "full"
}

export function InputGroup({ className, onMouseDown, width, ...props }: InputGroupProps) {
  useInteractionModality()
  function focusControl(event: MouseEvent<HTMLDivElement>) {
    onMouseDown?.(event)
    if (event.defaultPrevented) return
    const target = event.target as HTMLElement | null
    if (target?.closest("input, textarea, button, a")) return
    event.preventDefault()
    event.currentTarget.querySelector("input")?.focus()
  }
  return (
    <InputGroupContext.Provider value={true}>
      <div
        className={cn(inputBoxVariants({ variant: "default", width }), groupExtras, className)}
        data-slot="input-group"
        onMouseDown={focusControl}
        {...props}
      />
    </InputGroupContext.Provider>
  )
}

export function InputGroupAddon({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex shrink-0 items-center gap-1", className)}
      data-slot="input-group-addon"
      {...props}
    />
  )
}
