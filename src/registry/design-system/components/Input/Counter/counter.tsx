/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useRef, useState } from "react"
import type { ButtonHTMLAttributes, KeyboardEvent } from "react"

import { Divider } from "@/registry/design-system/components/Views/Divider"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./counter.css"

const counterTypes = ["default", "Text below", "Up and down"] as const
type CounterType = (typeof counterTypes)[number]

const stepperTypes = ["notation", "arrows"] as const
type StepperType = (typeof stepperTypes)[number]

export interface CounterProps {
  /** Counter variant — maps to Pixso 类型 prop */
  类型?: CounterType
  /** Stepper icon type for "default" variant — maps to Pixso Pedometer 类型 */
  步进器类型?: StepperType
  /** Current numeric value (controlled) */
  value?: number
  /** Default numeric value (uncontrolled) */
  defaultValue?: number
  /** Label text displayed alongside or below the counter */
  label?: string
  /** Minimum allowed value */
  min?: number
  /** Maximum allowed value */
  max?: number
  /** Step increment/decrement amount */
  step?: number
  /** Called when value changes via button press or input commit */
  onChange?: (value: number) => void
  /** Disable all interactions */
  disabled?: boolean
  className?: string
}

/* ── HM Symbol icons resolved from the local symbol map ── */

function PlusIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={className} name="plus" size={24} />
}

function MinusIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={className} name="minus" size={24} />
}

function ChevronUpIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={className} name="chevron_up" size={24} style={{ height: 12 }} />
}

function ChevronDownIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={className} name="chevron_down" size={24} style={{ height: 12 }} />
}

function ArrowLeftIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={className} name="chevron_left" size={24} />
}

function ArrowRightIcon({ className }: { className?: string }) {
  return <HMSymbolIcon className={className} name="chevron_right" size={24} />
}

/* ── Reusable Icon Button (circular, harmony style) ── */

interface IconBtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 28 | 32
  children: React.ReactNode
}

function IconBtn({ size = 32, children, className, ...props }: IconBtnProps) {
  return (
    <button
      type="button"
      className={cn("counter-icon-btn", size === 28 && "counter-icon-btn--sm", className)}
      {...props}
    >
      {children}
    </button>
  )
}

/* ── Counter Component ── */

function Counter({
  类型 = "default",
  步进器类型 = "notation",
  value: controlledValue,
  defaultValue,
  label = "Quantity",
  min = 0,
  max = 999,
  step = 1,
  onChange,
  disabled = false,
  className,
}: CounterProps) {
  const isControlled = controlledValue !== undefined
  const [internalValue, setInternalValue] = useState(defaultValue ?? 999)
  const value = isControlled ? controlledValue : internalValue

  const updateValue = useCallback(
    (next: number) => {
      if (!isControlled) setInternalValue(next)
      onChange?.(next)
    },
    [isControlled, onChange],
  )

  const canDecrement = !disabled && value > min
  const canIncrement = !disabled && value < max

  /* ── inline editing state ── */
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const wasEditing = useRef(false)

  useEffect(() => {
    if (isEditing) {
      wasEditing.current = true
      // Focus after React commits the input to DOM
      const timer = setTimeout(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [isEditing])

  const startEditing = useCallback(() => {
    if (disabled || isEditing) return
    setEditText(String(value))
    setIsEditing(true)
  }, [disabled, isEditing, value])

  const cancelEditing = useCallback(() => {
    setIsEditing(false)
    setEditText("")
  }, [])

  const commitEdit = useCallback(() => {
    if (!isEditing) return
    setIsEditing(false)
    const parsed = Number(editText)
    if (editText === "" || isNaN(parsed)) {
      setEditText("")
      return
    }
    const clamped = Math.max(min, Math.min(max, Math.round(parsed)))
    updateValue(clamped)
    setEditText("")
  }, [isEditing, editText, min, max, updateValue])

  const handleEditKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault()
        commitEdit()
      } else if (e.key === "Escape") {
        e.preventDefault()
        cancelEditing()
      }
    },
    [commitEdit, cancelEditing],
  )

  const handleDecrement = useCallback(() => {
    if (!canDecrement) return
    updateValue(Math.max(min, value - step))
  }, [canDecrement, min, value, step, updateValue])

  const handleIncrement = useCallback(() => {
    if (!canIncrement) return
    updateValue(Math.min(max, value + step))
  }, [canIncrement, max, value, step, updateValue])

  /* ── editable value slot — both text + input always in DOM, toggled via CSS ── */
  const renderValueSlot = (displayCls: string) => (
    <span className={cn("counter-value-cell", displayCls, isEditing && "counter-value-cell--editing")}>
      <span
        className="counter-value-text"
        onClick={() => startEditing()}
        role="button"
        tabIndex={disabled || isEditing ? -1 : 0}
      >
        {String(value)}
      </span>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        className="counter-value-input"
        value={editText}
        onChange={(e) => setEditText(e.target.value)}
        onBlur={commitEdit}
        onKeyDown={handleEditKeyDown}
        autoComplete="off"
      />
    </span>
  )

  return (
    <div
      className={cn("counter", `counter--type-${类型}`, className)}
      data-type={类型}
      data-disabled={disabled || undefined}
    >
      {/* ── type: default ── */}
      {类型 === "default" && (
          <div className="counter-default">
            <div className="counter-default__label-wrapper">
              <span className="counter-default__label">{label}</span>
              <Divider
                尺寸="0.5"
                颜色="var(--harmony-comp-divider, rgba(0, 0, 0, 0.2))"
                className="counter-default__label-divider"
                aria-hidden="true"
              />
            </div>
          <div className="counter-default__stepper">
            {步进器类型 === "arrows" ? (
              <>
                <IconBtn size={32} onClick={handleDecrement} disabled={!canDecrement} aria-label="Decrease">
                  <ArrowLeftIcon />
                </IconBtn>
                {renderValueSlot("counter-default__value")}
                <IconBtn size={32} onClick={handleIncrement} disabled={!canIncrement} aria-label="Increase">
                  <ArrowRightIcon />
                </IconBtn>
              </>
            ) : (
              <>
                <IconBtn size={32} onClick={handleDecrement} disabled={!canDecrement} aria-label="Decrease">
                  <MinusIcon />
                </IconBtn>
                {renderValueSlot("counter-default__value")}
                <IconBtn size={32} onClick={handleIncrement} disabled={!canIncrement} aria-label="Increase">
                  <PlusIcon />
                </IconBtn>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── type: Text below ── */}
      {类型 === "Text below" && (
        <div className="counter-text-below">
          <div className="counter-text-below__pill">
            <IconBtn size={28} onClick={handleDecrement} disabled={!canDecrement} aria-label="Decrease">
              <MinusIcon />
            </IconBtn>
            {renderValueSlot("counter-text-below__value")}
            <IconBtn size={28} onClick={handleIncrement} disabled={!canIncrement} aria-label="Increase">
              <PlusIcon />
            </IconBtn>
          </div>
          <span className="counter-text-below__label">{label}</span>
        </div>
      )}

      {/* ── type: Up and down ── */}
      {类型 === "Up and down" && (
        <div className="counter-up-down">
          <span className="counter-up-down__label">{label}</span>
          <div className="counter-up-down__box">
            {renderValueSlot("counter-up-down__value")}
            <Divider
              方向="vertical"
              尺寸="1"
              颜色="var(--harmony-comp-background-secondary, rgba(0, 0, 0, 0.098))"
              className="counter-up-down__box-divider"
              aria-hidden="true"
            />
            <div className="counter-up-down__arrows">
              <button
                type="button"
                className="counter-up-down__arrow-btn"
                onClick={handleIncrement}
                disabled={!canIncrement}
                aria-label="Increase"
              >
                <ChevronUpIcon />
              </button>
              <Divider
                尺寸="1"
                颜色="var(--harmony-comp-background-secondary, rgba(0, 0, 0, 0.098))"
                className="counter-up-down__arrow-divider"
                aria-hidden="true"
              />
              <button
                type="button"
                className="counter-up-down__arrow-btn"
                onClick={handleDecrement}
                disabled={!canDecrement}
                aria-label="Decrease"
              >
                <ChevronDownIcon />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export { Counter, counterTypes, stepperTypes }
export type { CounterType, StepperType }
