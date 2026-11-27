import { forwardRef, useCallback, useRef, useState } from "react"
import type { HTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./rating-phone.css"

const ratingValues = [1, 2, 3, 4, 5] as const
type RatingValue = (typeof ratingValues)[number]

interface RatingPhoneProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Controlled rating value (1-5) */
  value?: RatingValue
  /** Default rating value for uncontrolled mode */
  defaultValue?: RatingValue
  /** Callback when rating changes */
  onChange?: (value: RatingValue) => void
  /** Maximum number of stars (default 5) */
  max?: number
  /** Disable interaction */
  disabled?: boolean
  /** Read-only mode (display only, no interaction) */
  readOnly?: boolean
}

const RatingPhone = forwardRef<HTMLDivElement, RatingPhoneProps>(function RatingPhone({
  value: controlledValue,
  defaultValue,
  onChange,
  max = 5,
  disabled = false,
  readOnly = false,
  className,
  ...props
}, ref) {
  const isControlled = controlledValue !== undefined
  const [internalValue, setInternalValue] = useState<RatingValue>(
    defaultValue ?? 5
  )
  const [hoverValue, setHoverValue] = useState<number>(0)
  const innerRef = useRef<HTMLDivElement>(null)

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      innerRef.current = node
      if (typeof ref === "function") {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    },
    [ref]
  )

  const resolvedValue = isControlled ? controlledValue : internalValue
  const interactive = !disabled && !readOnly && onChange !== undefined

  const commit = useCallback(
    (star: number) => {
      const v = star as RatingValue
      if (!isControlled) {
        setInternalValue(v)
      }
      onChange?.(v)
    },
    [isControlled, onChange]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!interactive) return

      let next = resolvedValue
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault()
        next = Math.min(5, resolvedValue + 1) as RatingValue
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault()
        next = Math.max(1, resolvedValue - 1) as RatingValue
      }
      if (next !== resolvedValue) {
        commit(next)
        const starEl = innerRef.current?.children[next - 1] as HTMLElement | undefined
        starEl?.focus()
      }
    },
    [interactive, resolvedValue, commit]
  )

  return (
    <div
      ref={setRefs}
      className={cn(
        "pixso-rating-phone",
        disabled && "pixso-rating-phone--disabled",
        readOnly && "pixso-rating-phone--readonly",
        className
      )}
      role={interactive ? "radiogroup" : "img"}
      aria-label={`Rating: ${resolvedValue} out of ${max}`}
      aria-disabled={disabled || undefined}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {Array.from({ length: max }, (_, i) => {
        const star = (i + 1) as RatingValue
        const isActive = interactive
          ? hoverValue > 0
            ? star <= hoverValue
            : star <= resolvedValue
          : star <= resolvedValue

        return (
          <button
            key={star}
            type="button"
            className={cn(
              "pixso-rating-phone__star",
              isActive
                ? "pixso-rating-phone__star--active"
                : "pixso-rating-phone__star--inactive"
            )}
            role={interactive ? "radio" : undefined}
            aria-checked={interactive ? star === resolvedValue : undefined}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            disabled={disabled}
            tabIndex={interactive ? (star === resolvedValue ? 0 : -1) : -1}
            onClick={() => {
              if (interactive) commit(star)
            }}
            onMouseEnter={() => {
              if (interactive) setHoverValue(star)
            }}
            onMouseLeave={() => {
              if (interactive) setHoverValue(0)
            }}
          >
            <HMSymbolIcon
              className="pixso-rating-phone__star-icon"
              name="star_fill"
              size="1em"
            />
          </button>
        )
      })}
    </div>
  )
})

export { RatingPhone, ratingValues }
export type { RatingPhoneProps, RatingValue }
