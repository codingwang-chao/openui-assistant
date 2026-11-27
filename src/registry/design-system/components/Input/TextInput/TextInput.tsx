import { useState, useCallback, forwardRef } from "react"
import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./textinput.css"

/* ─── 本地 HM Symbol 图标 ─── */
const EyeIcon = () => (
  <HMSymbolIcon
    name="eye"
    size={20}
    style={{ fontVariationSettings: '"FILL" 0, "wght" 400, "GRAD" 0, "opsz" 24' }}
  />
)

const EyeOffIcon = () => (
  <HMSymbolIcon
    name="eye_slash"
    size={20}
    style={{ fontVariationSettings: '"FILL" 0, "wght" 400, "GRAD" 0, "opsz" 24' }}
  />
)

const XmarkIcon = () => <HMSymbolIcon name="xmark" size={18} />

/* ─── 类型常量（对齐 DSL 变体维度） ─── */
const textInputTypes = [
  "textinput-box-phone",
  "textinput-muti-phone",
  "textinput-none-phone",
] as const
type TextInputType = (typeof textInputTypes)[number]

const textInputStates = [
  "Normal",
  "Hover",
  "Focus",
  "Typing",
  "Actived",
  "Error",
  "Disable",
  "Count",
] as const
type TextInputState = (typeof textInputStates)[number]

/* ─── 各变体有效状态子集 ─── */
const boxPhoneStates = [
  "Normal",
  "Hover",
  "Focus",
  "Typing",
  "Actived",
  "Error",
  "Disable",
] as const
type BoxPhoneState = (typeof boxPhoneStates)[number]

const nonePhoneStates = [
  "Normal",
  "Hover",
  "Focus",
  "Typing",
  "Actived",
  "Error",
  "Disable",
  "Count",
] as const
type NonePhoneState = (typeof nonePhoneStates)[number]

const mutiPhoneStates = [
  "Normal",
  "Error",
] as const
type MutiPhoneState = (typeof mutiPhoneStates)[number]

const graySceneValues = ["OFF", "ON"] as const
type GrayScene = (typeof graySceneValues)[number]

/* ─── Space（仅 textinput-none-phone 变体生效：OFF=紧凑, ON=宽松） ─── */
const spaceValues = ["OFF", "ON"] as const
type SpaceValue = (typeof spaceValues)[number]

/* ─── 右侧图标类型（对齐 DSL icon=1, icon=2） ─── */
const rightIconTypes = ["none", "1", "2"] as const
type RightIconType = (typeof rightIconTypes)[number]

/* ─── Props（DSL 硬对齐） ─── */
interface TextInputSharedProps {
  /** 交互状态 — 对齐 DSL 状态维度 */
  状态?: TextInputState
  /** 灰色场景 — 仅 phone 系列变体生效（OFF=灰底透明, ON=白底） */
  灰色场景?: GrayScene
  value?: string
  placeholder?: string
  onChange?: (value: string) => void
  disabled?: boolean
  className?: string
}

interface TextInputSingleLineProps extends TextInputSharedProps {
  /** 右侧图标类型 — 对齐 DSL icon 维度: none=无图标, 1=显示/隐藏, 2=眼睛+清除 */
  icon?: RightIconType
  /** 自定义右侧图标（覆盖 icon 属性） */
  rightIcon?: ReactNode
  /** 错误提示文字（状态=Error 时显示） */
  errorText?: string
  /** 辅助文字 / 计数文字（状态=Count 时显示） */
  helperText?: string
  /** 输入框类型 (text/password) — 当 icon=1 时自动切换 */
  inputType?: "text" | "password"
}

type TextInputInputAttrs = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "placeholder" | "onChange" | "disabled" | "className"
>

type TextInputTextareaAttrs = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "placeholder" | "onChange" | "disabled" | "className"
>

interface TextInputBoxPhoneProps extends TextInputSingleLineProps, TextInputInputAttrs {}

interface TextInputNonePhoneProps
  extends Omit<TextInputSingleLineProps, "icon" | "rightIcon" | "灰色场景">,
    TextInputInputAttrs {
  /** Space — 仅 textinput-none-phone 变体生效（OFF=紧凑, ON=宽松） */
  Space?: SpaceValue
}

interface TextInputMutiPhoneProps extends TextInputSharedProps, TextInputTextareaAttrs {
  /** 多行内容的提示文字（muti/multi 类型） */
  hintText?: string
  rows?: number
}

type TextInputProps =
  | (TextInputBoxPhoneProps & { 类型?: "textinput-box-phone" })
  | (TextInputNonePhoneProps & { 类型: "textinput-none-phone" })
  | (TextInputMutiPhoneProps & { 类型: "textinput-muti-phone" })

interface TextInputPrimitiveProps extends TextInputSharedProps {
  variant: TextInputType
  icon?: RightIconType
  rightIcon?: ReactNode
  errorText?: string
  helperText?: string
  hintText?: string
  inputType?: "text" | "password"
  rows?: number
  Space?: SpaceValue
}

type TextInputPrimitiveInputProps = TextInputPrimitiveProps &
  TextInputInputAttrs & {
    variant: "textinput-box-phone" | "textinput-none-phone"
  }

type TextInputPrimitiveTextareaProps = TextInputPrimitiveProps &
  TextInputTextareaAttrs & {
    variant: "textinput-muti-phone"
  }

type TextInputPrimitiveRuntimeProps =
  | TextInputPrimitiveInputProps
  | TextInputPrimitiveTextareaProps

/* ─── 类型判断工具 ─── */
function isPhoneType(t: TextInputType): boolean {
  return t.endsWith("-phone")
}

function isMultiType(t: TextInputType): boolean {
  return t === "textinput-muti-phone"
}

/* ─── 右侧图标渲染（对齐 DSL .eye + .Small cancel） ─── */
function RightIconSlot({
  iconType,
  customIcon,
  passwordVisible,
  onTogglePassword,
  hasValue,
  onClear,
  disabled,
}: {
  iconType: RightIconType
  customIcon?: ReactNode
  passwordVisible: boolean
  onTogglePassword: () => void
  hasValue: boolean
  onClear: () => void
  disabled: boolean
}) {
  if (customIcon) {
    return (
      <span className="hm-textinput__right-icon" aria-hidden="true">
        {customIcon}
      </span>
    )
  }

  if (iconType === "none") return null

  const isDisabled = disabled

  /* 阻止 mousedown 冒泡导致 input 失焦 */
  const keepFocus = (e: React.MouseEvent) => e.preventDefault()

  /* icon=1: eye only (DSL 2486:9799 — .eye 20×20) */
  if (iconType === "1") {
    return (
      <button
        type="button"
        className="hm-textinput__right-icon hm-textinput__right-icon--clickable"
        onClick={isDisabled ? undefined : onTogglePassword}
        onMouseDown={keepFocus}
        disabled={isDisabled}
        aria-label={passwordVisible ? "隐藏密码" : "显示密码"}
        tabIndex={-1}
      >
        {passwordVisible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    )
  }

  /* icon=2: eye + cancel (DSL 2486:9807 — .eye 20×20 + .Small cancel 18×18) */
  if (iconType === "2") {
    return (
      <span className="hm-textinput__right-icon-group">
        <button
          type="button"
          className="hm-textinput__right-icon hm-textinput__right-icon--clickable"
          onClick={isDisabled ? undefined : onTogglePassword}
          onMouseDown={keepFocus}
          aria-label={passwordVisible ? "隐藏密码" : "显示密码"}
          tabIndex={-1}
          disabled={isDisabled}
        >
          {passwordVisible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
        {hasValue && !isDisabled && (
          <button
            type="button"
            className="hm-textinput__right-icon hm-textinput__right-icon--clickable hm-textinput__right-icon--cancel"
            onClick={onClear}
            onMouseDown={keepFocus}
            aria-label="清除输入"
            tabIndex={-1}
          >
            <XmarkIcon />
          </button>
        )}
      </span>
    )
  }

  return null
}

/* ─── 共享内核 ─── */
const TextInputPrimitive = forwardRef<HTMLInputElement | HTMLTextAreaElement, TextInputPrimitiveRuntimeProps>(
  (
    {
      variant: type,
      状态: controlledState,
      灰色场景 = "OFF",
      Space = "OFF",
      icon = "none",
      rightIcon: customIcon,
      errorText = "Error",
      helperText = "100",
      hintText = "最多 200 字",
      value: controlledValue,
      placeholder = "Input",
      onChange,
      disabled,
      rows = 5,
      inputType,
      className,
      ...rest
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = useState(controlledValue ?? "")
    const [internalFocused, setInternalFocused] = useState(false)
    const [passwordVisible, setPasswordVisible] = useState(false)

    const isControlled = controlledValue !== undefined
    const value = isControlled ? controlledValue : internalValue

    /* 状态解析：受控状态 > 内部推导 */
    const derivedState: TextInputState = (() => {
      if (controlledState) return controlledState
      if (disabled) return "Disable"
      if (internalFocused && value.length > 0) return "Typing"
      if (internalFocused) return "Focus"
      return "Normal"
    })()

    const 状态 = derivedState
    const isDisabled = disabled || 状态 === "Disable"

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (isDisabled) return
        const v = e.target.value
        onChange?.(v)
        if (!isControlled) setInternalValue(v)
      },
      [isDisabled, onChange, isControlled],
    )

    const handleFocus = useCallback(() => {
      setInternalFocused(true)
    }, [])

    const handleBlur = useCallback(() => {
      setInternalFocused(false)
    }, [])

    const handleTogglePassword = useCallback(() => {
      setPasswordVisible((prev) => !prev)
    }, [])

    const handleClear = useCallback(() => {
      setInternalValue("")
      onChange?.("")
    }, [onChange])

    /* ─── 输入框 type 推导 ─── */
    const resolvedInputType: string = (() => {
      if (inputType) return inputType
      if (icon === "1" || icon === "2") {
        return passwordVisible ? "password" : "text"
      }
      return "text"
    })()

    /* ─── CSS 类名构建 ─── */
    const baseClass = "hm-textinput"
    const typeClass = `hm-textinput--${type}`
    const stateClass = `hm-textinput--${状态.toLowerCase()}`
    /* box-phone / muti-phone 仍使用"灰色场景"维度；NonePhone 改用 Space 维度 */
    const grayClass =
      isPhoneType(type) && type !== "textinput-none-phone"
        ? `hm-textinput--gray-${灰色场景.toLowerCase()}`
        : ""
    const spaceClass =
      type === "textinput-none-phone"
        ? `hm-textinput--space-${Space.toLowerCase()}`
        : ""
    const multiClass = isMultiType(type) ? "hm-textinput--multi" : ""

    /* ─── 渲染：多行类型（textarea） ─── */
    if (isMultiType(type)) {
      return (
        <div
          className={cn(
            baseClass,
            typeClass,
            stateClass,
            grayClass,
            spaceClass,
            multiClass,
            isDisabled && "hm-textinput--disabled",
            className,
          )}
        >
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            className="hm-textinput__textarea"
            value={value}
            placeholder={placeholder}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={isDisabled}
            rows={rows}
            {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
          {hintText && (
            <span
              className={cn(
                "hm-textinput__hint",
                状态 === "Error" && "hm-textinput__hint--error",
              )}
            >
              {hintText}
            </span>
          )}
        </div>
      )
    }
    /* ─── 渲染：单行类型（input） ─── */
    const showCursor = 状态 === "Typing" || 状态 === "Actived"
    const showRightIcons = type !== "textinput-none-phone" && (icon !== "none" || !!customIcon)

    return (
      <div
        className={cn(
          baseClass,
          typeClass,
          stateClass,
          grayClass,
          spaceClass,
          isDisabled && "hm-textinput--disabled",
          className,
        )}
      >
        <div className="hm-textinput__field-wrapper">
          <div className="hm-textinput__field-inner">
            {showCursor && (
              <span
                className={cn(
                  "hm-textinput__cursor",
                  状态 === "Actived" && "hm-textinput__cursor--start",
                )}
              />
            )}
            <input
              ref={ref as React.Ref<HTMLInputElement>}
              className="hm-textinput__input"
              type={resolvedInputType}
              value={value}
              placeholder={placeholder}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              disabled={isDisabled}
              {...(rest as InputHTMLAttributes<HTMLInputElement>)}
            />
          </div>

          {状态 === "Hover" && !isDisabled && !showRightIcons && (
            <span className="hm-textinput__text-cursor" />
          )}

          {/* 右侧图标区域 — DSL .right_icon (32×32, corner=16) */}
          {showRightIcons && (
            <RightIconSlot
              iconType={icon}
              customIcon={customIcon}
              passwordVisible={passwordVisible}
              onTogglePassword={handleTogglePassword}
              hasValue={value.length > 0}
              onClear={handleClear}
              disabled={!!isDisabled}
            />
          )}
        </div>

        {/* Error / Count 辅助文字 */}
        {(状态 === "Error" || 状态 === "Count") && (
          <span
            className={cn(
              "hm-textinput__helper-text",
              状态 === "Error" && "hm-textinput__helper-text--error",
              状态 === "Count" && "hm-textinput__helper-text--count",
            )}
          >
            {状态 === "Error"
              ? errorText
              : `${String(value ?? "").length}/${helperText}`}
          </span>
        )}
      </div>
    )
  },
)

TextInputPrimitive.displayName = "TextInputPrimitive"

const TextInputBoxPhone = forwardRef<HTMLInputElement, TextInputBoxPhoneProps>((props, ref) => (
  <TextInputPrimitive
    {...props}
    variant="textinput-box-phone"
    ref={ref as React.Ref<HTMLInputElement | HTMLTextAreaElement>}
  />
))

TextInputBoxPhone.displayName = "TextInputBoxPhone"

const TextInputNonePhone = forwardRef<HTMLInputElement, TextInputNonePhoneProps>((props, ref) => {
  const {
    icon: _icon,
    rightIcon: _rightIcon,
    灰色场景: _grayScene,
    ...rest
  } = props as TextInputNonePhoneProps & {
    icon?: RightIconType
    rightIcon?: ReactNode
    灰色场景?: GrayScene
  }

  return (
    <TextInputPrimitive
      {...rest}
      variant="textinput-none-phone"
      icon="none"
      ref={ref as React.Ref<HTMLInputElement | HTMLTextAreaElement>}
    />
  )
})

TextInputNonePhone.displayName = "TextInputNonePhone"

const TextInputMutiPhone = forwardRef<HTMLTextAreaElement, TextInputMutiPhoneProps>((props, ref) => (
  <TextInputPrimitive
    {...props}
    variant="textinput-muti-phone"
    ref={ref as React.Ref<HTMLInputElement | HTMLTextAreaElement>}
  />
))

TextInputMutiPhone.displayName = "TextInputMutiPhone"

const TextInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, TextInputProps>(
  (props, ref) => {
    const type = props.类型 ?? "textinput-box-phone"

    if (type === "textinput-muti-phone") {
      const { 类型: _type, ...rest } = props as TextInputMutiPhoneProps & {
        类型: "textinput-muti-phone"
      }

      return (
        <TextInputPrimitive
          {...rest}
          variant="textinput-muti-phone"
          ref={ref}
        />
      )
    }

    if (type === "textinput-none-phone") {
      const { 类型: _type, ...rest } = props as TextInputNonePhoneProps & {
        类型: "textinput-none-phone"
      }

      return (
        <TextInputPrimitive
          {...rest}
          variant="textinput-none-phone"
          ref={ref}
        />
      )
    }

    const { 类型: _type, ...rest } = props as TextInputBoxPhoneProps & {
      类型?: "textinput-box-phone"
    }

    return (
      <TextInputPrimitive
        {...rest}
        variant="textinput-box-phone"
        ref={ref}
      />
    )
  },
)

TextInput.displayName = "TextInput"

export {
  TextInput,
  TextInputBoxPhone,
  TextInputNonePhone,
  TextInputMutiPhone,
  textInputTypes,
  textInputStates,
  boxPhoneStates,
  nonePhoneStates,
  mutiPhoneStates,
  graySceneValues,
  spaceValues,
  rightIconTypes,
}
export type {
  TextInputProps,
  TextInputBoxPhoneProps,
  TextInputNonePhoneProps,
  TextInputMutiPhoneProps,
  TextInputType,
  TextInputState,
  BoxPhoneState,
  NonePhoneState,
  MutiPhoneState,
  GrayScene,
  SpaceValue,
  RightIconType,
}
