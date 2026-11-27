"use client";

/**
 * 组件共用的运行时：表单字段命名 / 校验、动作触发，以及字段外壳。
 * 行为与 intelligent-UI 的表单机制保持一致，这样 Form、@ToAssistant 与
 * rules 校验在鸿蒙组件里同样有效。
 */
import {
  ACTION_STEPS,
  parseStructuredRules,
  useFormName,
  useFormValidation,
  useTriggerAction,
} from "@openuidev/react-lang";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { createContext, useContext } from "react";
function sends(plan: { steps?: { type: string; refType?: string }[] }) {
  const steps = plan?.steps;
  if (!steps) return true;
  return steps.some(
    (step) =>
      step.type === ACTION_STEPS.ToAssistant ||
      step.type === "custom_action" ||
      (step.type === ACTION_STEPS.Run && step.refType === "mutation"),
  );
}

/**
 * 执行组件的 action。没有 action 的按钮会把标签发给助手；在 Form 内，
 * 任何发送动作都会先校验所有字段的 rules，失败则停下。
 */
export function useRunAction() {
  const trigger = useTriggerAction();
  const formName = useFormName();
  const form = useFormValidation();

  return (message: string, plan?: unknown, sendLabel?: boolean) => {
    if (!plan && !sendLabel) return;
    if (form && (!plan || sends(plan as { steps?: { type: string; refType?: string }[] })) && !form.validateForm())
      return;
    if (plan) trigger(message, formName, plan as never);
    else trigger(message, formName);
  };
}

/** 注册字段 rules，返回是否必填、当前错误和失焦 / 编辑时的处理。 */
export function useFieldRules(name: string, rules: unknown, value: unknown) {
  const form = useFormValidation();
  // rules 是模型偶尔会换写法的普通对象，用序列化结果当依赖。
  const rulesKey = JSON.stringify(rules ?? null);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- 依赖取序列化结果，避免对象每次渲染都是新引用。
  const parsed = useMemo(() => parseStructuredRules(rules), [rulesKey]);
  const latest = useRef(value);
  // 在提交阶段同步 ref，失焦校验读到的一定是本次渲染的值。
  useLayoutEffect(() => {
    latest.current = value;
  }, [value]);

  const active = !!form && parsed.length > 0;
  const register = form?.registerField;
  const unregister = form?.unregisterField;

  useEffect(() => {
    if (!register || !unregister || parsed.length === 0) return;
    register(name, parsed, () => latest.current);
    return () => unregister(name);
  }, [register, unregister, name, parsed]);

  return {
    required: active && parsed.some((rule) => rule.type === "required"),
    error: active ? form?.errors[name] : undefined,
    check: () => {
      if (active && form) form.validateField(name, latest.current, parsed);
    },
    clear: () => {
      if (active) form?.clearFieldError(name);
    },
  };
}

/** 字段的状态键：语句名优先，其次标签，最后生成的 id。 */
export function useFieldName(label: string | undefined, statementId: string | undefined) {
  const id = useId();
  return statementId || (typeof label === "string" && label) || id;
}

/** 表单字段外壳：标签、必填星号、说明和错误。 */
export function FieldShell({
  label,
  required,
  error,
  hint,
  children,
}: {
  label?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="hos7-field">
      {label ? (
        <span className="hos7-field__label">
          {label}
          {required ? (
            <span className="hos7-field__required" aria-hidden>
              *
            </span>
          ) : null}
        </span>
      ) : null}
      {children}
      {error ? (
        <span className="hos7-field__error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="hos7-field__hint">{hint}</span>
      ) : null}
    </div>
  );
}

/** 把 `**加粗**` 与反引号转成可读的行内样式。 */
export function InlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return <code key={index}>{part.slice(1, -1)}</code>;
        }
        return part;
      })}
    </>
  );
}

/**
 * 是否渲染在页面顶部栏的动作槽里。官方 FloatingTitleBar 的槽位会给每个动作
 * 自动加 `material="ultra-thin"`（玻璃底盘），本地快照没有这层，所以由
 * AppShell 在渲染 actions 时显式打开，IconButton 再据此选择材质。
 */
export const NavigationActionContext = createContext(false);

export function useNavigationAction() {
  return useContext(NavigationActionContext);
}
