import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react"
import type { ComponentProps } from "react"

import { isDevelopment } from "../lib/dev"
import { cn } from "../lib/utils"

interface FieldContextValue {
  controlId: string
  descriptionId: string
  errorId: string
  labelId: string
  hasControl: boolean
  hasDescription: boolean
  hasError: boolean
  hasGroup: boolean
  registerControl: () => () => void
  registerDescription: () => () => void
  registerError: () => () => void
  registerGroup: () => () => void
  registerLabel: () => () => void
}

const FieldContext = createContext<FieldContextValue | null>(null)

export interface FieldProps extends ComponentProps<"div"> {
  orientation?: "vertical" | "horizontal"
}

export function Field({ className, orientation = "horizontal", ...props }: FieldProps) {
  const fieldId = useId()
  const controlId = `${fieldId}-control`
  const descriptionId = `${fieldId}-description`
  const errorId = `${fieldId}-error`
  const labelId = `${fieldId}-label`

  const [hasControl, setHasControl] = useState(false)
  const [hasDescription, setHasDescription] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [hasGroup, setHasGroup] = useState(false)
  const [hasLabel, setHasLabel] = useState(false)

  const counts = useRef({ control: 0, description: 0, error: 0, group: 0, label: 0 })
  const registerControl = useCallback(() => {
    counts.current.control += 1
    setHasControl(true)
    return () => {
      counts.current.control -= 1
      if (counts.current.control === 0) setHasControl(false)
    }
  }, [])
  const registerGroup = useCallback(() => {
    counts.current.group += 1
    setHasGroup(true)
    return () => {
      counts.current.group -= 1
      if (counts.current.group === 0) setHasGroup(false)
    }
  }, [])
  const registerDescription = useCallback(() => {
    counts.current.description += 1
    setHasDescription(true)
    return () => {
      counts.current.description -= 1
      if (counts.current.description === 0) setHasDescription(false)
    }
  }, [])
  const registerError = useCallback(() => {
    counts.current.error += 1
    setHasError(true)
    return () => {
      counts.current.error -= 1
      if (counts.current.error === 0) setHasError(false)
    }
  }, [])
  const registerLabel = useCallback(() => {
    counts.current.label += 1
    setHasLabel(true)
    return () => {
      counts.current.label -= 1
      if (counts.current.label === 0) setHasLabel(false)
    }
  }, [])

  useEffect(() => {
    if (isDevelopment() && hasLabel && !hasControl && !hasGroup) {
      console.error(
        "Field: a FieldLabel is mounted but no control consumed `useFieldControl()`, so the " +
          "label has nothing to point at and clicking it does nothing. It emits no `htmlFor` " +
          "in this state rather than a dangling one, because a `for` pointing at no element " +
          "is reported by neither axe nor the rendered page (I12).\n" +
          "There are two fixes and they are not interchangeable. If the control is a labelable " +
          "element — input, textarea, select, or a library part built on one — spread the hook " +
          "onto it: `const control = useFieldControl(); <input {...control} />`. If it is NOT " +
          "labelable — anything whose root is a div with role=group / radiogroup / slider, " +
          "such as ToggleGroup or Slider — then `<label for>` cannot name it at all, and the " +
          "hook for it is `useFieldGroup()`, which hands back `aria-labelledby` instead of an " +
          "`id`. Spreading `useFieldControl()` onto one of those would silence this message " +
          "and leave the control unnamed."
      )
    }
  }, [hasControl, hasGroup, hasLabel])

  const value = useMemo<FieldContextValue>(
    () => ({
      controlId,
      descriptionId,
      errorId,
      labelId,
      hasControl,
      hasDescription,
      hasError,
      hasGroup,
      registerControl,
      registerDescription,
      registerError,
      registerGroup,
      registerLabel,
    }),
    [
      controlId,
      descriptionId,
      errorId,
      labelId,
      hasControl,
      hasDescription,
      hasError,
      hasGroup,
      registerControl,
      registerDescription,
      registerError,
      registerGroup,
      registerLabel,
    ]
  )

  return (
    <FieldContext.Provider value={value}>
      <div
        className={cn(
          "grid w-full gap-2",
          "auto-rows-min",
          "data-[orientation=vertical]:[&>*]:w-full",
          "data-[orientation=vertical]:[&>.sr-only]:w-auto",
          "data-[orientation=horizontal]:grid-cols-[1fr_auto]",
          "data-[orientation=horizontal]:[grid-template-areas:'label_control']",
          "data-[orientation=horizontal]:[&>[data-slot=field-label]]:[grid-area:label]",
          "data-[orientation=horizontal]:items-center",
          "data-[orientation=horizontal]:[&>[data-slot=field-description]]:col-span-full",
          "data-[orientation=horizontal]:[&>[data-slot=field-error]]:col-span-full",
          "[scroll-margin-block-end:calc(var(--safe-bottom)_+_var(--kb-inset)_+_var(--sp-4))]",
          className
        )}
        data-invalid={hasError || undefined}
        data-orientation={orientation}
        data-slot="field"
        role="group"
        {...props}
      />
    </FieldContext.Provider>
  )
}

export function FieldGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex w-full flex-col gap-6", className)}
      data-slot="field-group"
      {...props}
    />
  )
}

export function FieldLabel({ className, htmlFor, ...props }: ComponentProps<"label">) {
  const field = useContext(FieldContext)
  const registerLabel = field?.registerLabel
  useEffect(() => registerLabel?.(), [registerLabel])
  return (
    <label
      className={cn("text-[length:var(--text-base)] leading-[var(--leading-21)] font-medium", className)}
      data-slot="field-label"
      id={field?.labelId}
      htmlFor={htmlFor ?? (field?.hasControl ? field.controlId : undefined)}
      {...props}
    />
  )
}

export function FieldDescription({ className, ...props }: ComponentProps<"p">) {
  const field = useContext(FieldContext)
  const registerDescription = field?.registerDescription
  useEffect(() => registerDescription?.(), [registerDescription])
  return (
    <p
      className={cn("text-[length:var(--text-sm)] leading-[var(--leading-19)] text-muted-foreground", className)}
      data-slot="field-description"
      id={field?.descriptionId}
      {...props}
    />
  )
}

export function FieldError({ className, children, ...props }: ComponentProps<"div">) {
  const field = useContext(FieldContext)
  const registerError = field?.registerError
  const hasMessage = Boolean(children)
  useEffect(() => {
    if (!hasMessage) return
    return registerError?.()
  }, [registerError, hasMessage])
  if (!hasMessage) return null
  return (
    <div
      className={cn(
        "text-[length:var(--text-sm)] leading-[var(--leading-19)]",
        "text-[color-mix(in_oklab,var(--destructive),var(--foreground)_16%)]",
        className
      )}
      data-slot="field-error"
      id={field?.errorId}
      role="alert"
      {...props}
    >
      {children}
    </div>
  )
}

export function FieldSet({ className, ...props }: ComponentProps<"fieldset">) {
  return (
    <fieldset
      className={cn(
        "w-full min-w-0",
        "[&>[data-slot=field-legend]]:mb-3",
        "[&>[data-slot=field]+[data-slot=field]]:mt-4",
        className
      )}
      data-slot="field-set"
      {...props}
    />
  )
}

export interface FieldLegendProps extends ComponentProps<"legend"> {
  variant?: "default" | "label"
}

export function FieldLegend({ className, variant = "default", ...props }: FieldLegendProps) {
  return (
    <legend
      className={cn(
        "text-[length:var(--text-base)] leading-[var(--leading-21)] font-medium",
        "data-[variant=label]:text-[length:var(--text-sm)] data-[variant=label]:leading-[var(--leading-19)]",
        className
      )}
      data-slot="field-legend"
      data-variant={variant}
      {...props}
    />
  )
}

export interface FieldControlProps {
  id: string
  "aria-describedby": string | undefined
  "aria-invalid": true | undefined
}

export function useFieldControl(): FieldControlProps | null {
  const field = useContext(FieldContext)
  const registerControl = field?.registerControl
  useEffect(() => registerControl?.(), [registerControl])
  if (!field) return null
  return {
    id: field.controlId,
    "aria-describedby": describedBy(field),
    "aria-invalid": field.hasError || undefined,
  }
}

export interface FieldGroupControlProps {
  "aria-labelledby": string
  "aria-describedby": string | undefined
  "aria-invalid": true | undefined
}

export function useFieldGroup(): FieldGroupControlProps | null {
  const field = useContext(FieldContext)
  const registerGroup = field?.registerGroup
  useEffect(() => registerGroup?.(), [registerGroup])
  if (!field) return null
  return {
    "aria-labelledby": field.labelId,
    "aria-describedby": describedBy(field),
    "aria-invalid": field.hasError || undefined,
  }
}

function describedBy(field: FieldContextValue): string | undefined {
  return (
    [field.hasDescription ? field.descriptionId : null, field.hasError ? field.errorId : null]
      .filter(Boolean)
      .join(" ") || undefined
  )
}
