import { useCallback, useEffect, useRef, useState } from "react"
import type { InputHTMLAttributes } from "react"

import { Divider } from "@/registry/design-system/components/Views/Divider"
import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import {
  type FloatingSearchPhoneOpacity,
  type FloatingSearchPhoneSearch,
  type FloatingSearchPhoneState,
} from "./floating-search-phone.constants"
import "./floating-search-phone.css"

const standardMaterialLayerClassNames = [
  "hm-material-style-layer-floating-thin-fill-1",
  "hm-material-style-layer-floating-thin-fill-2",
  "hm-material-style-layer-floating-thin-effect-1",
  "hm-material-style-layer-floating-thin-effect-3",
  "hm-material-style-layer-floating-thin-effect-4",
  "hm-material-style-layer-floating-thin-effect-5",
  "hm-material-style-layer-floating-thin-effect-6",
  "hm-material-style-layer-floating-thin-effect-7",
  "hm-material-style-layer-floating-thin-effect-8",
] as const

interface FloatingSearchPhoneProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** 搜索开关：ON 显示搜索操作栏，OFF 显示搜索框占位 */
  Search?: FloatingSearchPhoneSearch
  /** 组件状态（外部控制）；不传时组件自动管理 Focus/Typing/Normal */
  状态?: FloatingSearchPhoneState
  /** 通透度/材质层级 */
  通透度?: FloatingSearchPhoneOpacity
  /** 搜索按钮文本 */
  searchButtonText?: string
  /** 搜索按钮点击回调 */
  onSearch?: (value: string) => void
}

function FloatingSearchPhone({
  Search: search = "OFF",
  状态: externalState,
  通透度: transparency = "标准",
  placeholder = "搜索",
  searchButtonText = "Search",
  value: controlledValue,
  onChange,
  onSearch,
  className,
  disabled,
  onFocus,
  onBlur,
  ...props
}: FloatingSearchPhoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const isControlled = controlledValue !== undefined

  /* Internal value for uncontrolled mode */
  const [internalValue, setInternalValue] = useState("")
  const value = isControlled ? controlledValue : internalValue

  /* Internal state auto-management (only when 状态 is not passed externally) */
  const [autoState, setAutoState] =
    useState<FloatingSearchPhoneState>("Normal")
  const state = externalState ?? autoState
  const stateDataAttr = state.toLowerCase().replace(/\s+/g, "-")
  const isDisabled = disabled === true

  const hasInput = value !== undefined && value !== ""
  const useStandardMaterialLayers = transparency === "标准"

  /* Auto-focus + cursor positioning when externally controlled state is Actived/Typing */
  useEffect(() => {
    if (!externalState || !inputRef.current) return
    if (externalState === "Actived") {
      inputRef.current.focus()
      requestAnimationFrame(() => {
        inputRef.current?.setSelectionRange(0, 0)
      })
    } else if (externalState === "Typing") {
      inputRef.current.focus()
      requestAnimationFrame(() => {
        const len = String(value ?? "").length
        inputRef.current?.setSelectionRange(len, len)
      })
    }
  }, [externalState, value])

  const handleFocus = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      onFocus?.(e)
      if (!externalState) setAutoState("Focus")
    },
    [onFocus, externalState],
  )

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      onBlur?.(e)
      if (!externalState) {
        setAutoState(hasInput ? "Actived" : "Normal")
      }
    },
    [onBlur, externalState, hasInput],
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setInternalValue(e.target.value)
      }
      onChange?.(e)
      if (!externalState) {
        setAutoState("Typing")
      }
    },
    [onChange, externalState, isControlled],
  )

  const handleContainerClick = useCallback(() => {
    inputRef.current?.focus()
  }, [])

  const handleSearchClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onSearch?.(String(value ?? ""))
    },
    [onSearch, value],
  )

  return (
    <div
      className={cn(
        "hm-floating-search-phone",
        useStandardMaterialLayers &&
          "hm-material-style-layer-floating-thin-effect-2",
        className,
      )}
      data-search={search}
      data-state={stateDataAttr}
      data-transparency={transparency}
      onClick={handleContainerClick}
      aria-disabled={isDisabled || undefined}
      role="searchbox"
    >
      {useStandardMaterialLayers
        ? standardMaterialLayerClassNames.map((layerClassName) => (
            <span
              className={cn("hm-material-style-layer", layerClassName)}
              key={layerClassName}
            />
          ))
        : null}
      {/* State overlay */}
      <span className="hm-fsp__overlay" />

      {/* Left search icon */}
      <span className="hm-fsp__icon" aria-hidden="true">
        <HMSymbolIcon
          name="magnifyingglass"
          size={16}
        />
      </span>

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        className="hm-fsp__input"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={isDisabled}
        {...props}
      />

      {/* Right cancel button — shown when Typing or Output (Search=OFF) */}
      {search === "OFF" && (state === "Typing" || state === "Output") && (
        <span
          className="hm-fsp__cancel"
          onClick={(e) => {
            e.stopPropagation()
            if (!isControlled) setInternalValue("")
            onChange?.({ target: { value: "" } } as React.ChangeEvent<HTMLInputElement>)
            if (!externalState) setAutoState("Normal")
          }}
          role="button"
          tabIndex={isDisabled ? -1 : 0}
          aria-label="Clear"
        >
          <HMSymbolIcon name="xmark" size={18} />
        </span>
      )}

      {/* Search action row — shown when Search=ON */}
      {search === "ON" && (
        <span className="hm-fsp__action">
          <span
            className="hm-fsp__action-voice"
            onClick={(e) => e.stopPropagation()}
            role="button"
            tabIndex={isDisabled ? -1 : 0}
          >
            {(state === "Typing" || state === "Output") ? (
              <HMSymbolIcon name="xmark" size={18} />
            ) : (
              <HMSymbolIcon name="mic" size={18} />
            )}
          </span>
          <Divider
            方向="vertical"
            尺寸="1"
            颜色="var(--harmony-comp-divider, rgba(0, 0, 0, 0.2))"
            className="hm-fsp__action-divider"
            aria-hidden="true"
          />
          <span
            className="hm-fsp__action-button"
            onClick={handleSearchClick}
            role="button"
            tabIndex={isDisabled ? -1 : 0}
          >
            {searchButtonText}
          </span>
        </span>
      )}
    </div>
  )
}

export { FloatingSearchPhone }
export type { FloatingSearchPhoneProps }
