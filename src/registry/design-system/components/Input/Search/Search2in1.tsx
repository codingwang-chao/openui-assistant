import { useCallback, useRef, useState } from "react"
import type { InputHTMLAttributes } from "react"

import { Divider } from "@/registry/design-system/components/Views/Divider"
import { cn } from "@/registry/design-system/lib/utils"

import { SearchIcon, VoiceIcon } from "./Search"
import {
  type SearchState,
  type SearchToggle,
} from "./search.constants"
import "./search.css"

interface Search2in1Props
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** 搜索开关：ON 显示搜索操作栏，OFF 显示搜索框占位 */
  Search?: SearchToggle
  /** 组件状态（外部控制）；不传时组件自动管理 */
  状态?: SearchState
  /** 搜索按钮文本 */
  searchButtonText?: string
  /** 搜索按钮点击回调 */
  onSearch?: (value: string) => void
}

function Search2in1({
  Search: search = "OFF",
  状态: externalState,
  placeholder = "搜索",
  searchButtonText = "Search",
  value: controlledValue,
  onChange,
  onSearch,
  onFocus,
  onBlur,
  className,
  disabled,
  ...props
}: Search2in1Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const isControlled = controlledValue !== undefined

  const [internalValue, setInternalValue] = useState("")
  const value = isControlled ? controlledValue : internalValue

  const [autoState, setAutoState] = useState<SearchState>("Normal")
  const state = externalState ?? autoState
  const stateDataAttr = state.toLowerCase().replace(/\s+/g, "-")
  const isDisabled = disabled === true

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
        const hasVal =
          (isControlled ? controlledValue : internalValue) !== undefined &&
          (isControlled ? controlledValue : internalValue) !== ""
        setAutoState(hasVal ? "Actived" : "Normal")
      }
    },
    [onBlur, externalState, isControlled, controlledValue, internalValue],
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setInternalValue(e.target.value)
      }
      onChange?.(e)
      if (!externalState) setAutoState("Typing")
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
        "hm-search",
        "hm-search--type-2in1",
        className,
      )}
      data-search={search}
      data-state={stateDataAttr}
      onClick={handleContainerClick}
      aria-disabled={isDisabled || undefined}
      role="searchbox"
    >
      <span className="hm-search__overlay" />

      <span className="hm-search__icon" aria-hidden="true">
        <SearchIcon />
      </span>

      <input
        ref={inputRef}
        type="text"
        className="hm-search__input"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={isDisabled}
        {...props}
      />

      {search === "ON" && (
        <span className="hm-search__action">
          <span
            className="hm-search__action-voice"
            onClick={(e) => e.stopPropagation()}
            role="button"
            tabIndex={isDisabled ? -1 : 0}
          >
            <VoiceIcon />
          </span>
          <Divider
            方向="vertical"
            尺寸="1"
            颜色="var(--harmony-comp-background-tertiary, rgba(0, 0, 0, 0.047))"
            className="hm-search__action-divider"
            aria-hidden="true"
          />
          <span
            className="hm-search__action-button"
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

export { Search2in1 }
export type { Search2in1Props }
