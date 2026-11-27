"use client";

/**
 * 交互与表单组件。
 *
 * 按钮、输入框、开关、复选、单选、分段控件、滑块和日期选择器都直接使用官方
 * HOS7 源码，因此高度、圆角、配色、按压反馈与官方组件完全一致。这里补充的
 * 是 OpenUI 的 `$变量` 绑定、Form 校验和“行式字段”（标题 + 说明 + 控件）的
 * 组合方式。
 */
import {
  defineComponent,
  FormNameContext,
  FormValidationContext,
  useCreateFormValidation,
  useIsStreaming,
  useStateField,
} from "@openuidev/react-lang";
import { ChevronDown, Minus, Plus, Search } from "lucide-react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { z } from "zod";

import { Button as OfficialButton } from "../../registry/hos7/ui/button";
import {
  Checkbox as OfficialCheckbox,
  CheckboxGroup,
} from "../../registry/hos7/ui/checkbox";
import { DatePicker as OfficialDatePicker } from "../../registry/hos7/ui/date-picker";
import { IconTile } from "../../registry/hos7/ui/icon-tile";
import { Input as OfficialInput } from "../../registry/hos7/ui/input";
import {
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
} from "../../registry/hos7/ui/list";
import {
  RadioGroup as OfficialRadioGroup,
  RadioGroupItem,
} from "../../registry/hos7/ui/radio-group";
import {
  SegmentedControl as OfficialSegmentedControl,
  SegmentedControlItem,
} from "../../registry/hos7/ui/segmented-control";
import { Slider as OfficialSlider } from "../../registry/hos7/ui/slider";
import { Switch as OfficialSwitch } from "../../registry/hos7/ui/switch";
import { Textarea as OfficialTextarea } from "../../registry/hos7/ui/textarea";
import { FieldShell, useFieldName, useFieldRules, useNavigationAction, useRunAction } from "./runtime";
import {
  children as childrenSlot,
  color as colorSchema,
  option as optionSchema,
  optionList,
  reactive,
  rulesSchema,
  type Option,
} from "./schema";
import { resolveIcon } from "./theme";

const step = (value: number | undefined) => (value === undefined ? undefined : value * 4);

/* ------------------------------------------------------------------ 按钮 */

const buttonVariant = z.enum(["filled", "tonal", "outline", "text"]);
const buttonTone = z.enum(["primary", "danger"]);

export const Button = defineComponent({
  name: "Button",
  description:
    "胶囊按钮。filled 是主操作，tonal 是次级，outline 描边，text 只留文字。不带 action 时把 label 发给助手；在 Form 里会先校验字段。",
  props: z.object({
    label: z.string(),
    action: z.any().optional().describe("点击动作，例如 @ToAssistant(\"提交\")。"),
    variant: buttonVariant.optional(),
    tone: buttonTone.optional().describe("danger 用于删除等破坏性操作。"),
    size: z.enum(["sm", "md", "lg"]).optional(),
    icon: z.string().optional().describe("图标名，例如 \"plus\"。"),
    disabled: z.boolean().optional(),
    block: z.boolean().optional().describe("占满整行宽度。"),
  }),
  component: function ButtonView({ props }) {
    const run = useRunAction();
    const streaming = useIsStreaming();
    const Glyph = props.icon ? resolveIcon(props.icon) : null;
    const label = String(props.label ?? "");
    const variant = props.variant ?? "filled";
    const danger = props.tone === "danger";

    const official =
      variant === "tonal"
        ? "secondary"
        : variant === "outline"
          ? "ghost"
          : variant === "text"
            ? "ghost"
            : "default";

    const extra =
      danger && (variant === "filled" || variant === "tonal")
        ? "bg-destructive text-white"
        : danger
          ? "text-destructive"
          : variant === "outline"
            ? "border border-border"
            : "";

    return (
      <OfficialButton
        className={`${extra}${props.block ? " w-full min-w-0" : ""}`}
        disabled={Boolean(props.disabled) || streaming}
        size={props.size === "sm" ? "sm" : "default"}
        variant={official}
        onClick={() => run(label, props.action, true)}
      >
        {Glyph ? <Glyph size={props.size === "sm" ? 16 : 20} strokeWidth={2} aria-hidden /> : null}
        {label}
      </OfficialButton>
    );
  },
});

export const IconButton = defineComponent({
  name: "IconButton",
  description:
    "圆形纯图标按钮，label 只用于读屏。需要 action；导航栏右侧的操作用它。",
  props: z.object({
    icon: z.string().describe("图标名，例如 \"plus\"。"),
    label: z.string().optional().describe("读屏与发送时使用的文字。"),
    action: z.any().optional(),
    variant: z.enum(["plain", "tonal", "filled"]).optional(),
    size: z.enum(["sm", "md"]).optional(),
  }),
  component: function IconButtonView({ props }) {
    const run = useRunAction();
    const streaming = useIsStreaming();
    const inNavAction = useNavigationAction();
    const Glyph = resolveIcon(props.icon);
    const label = props.label || String(props.icon ?? "");
    return (
      <OfficialButton
        aria-label={label}
        disabled={streaming}
        material={inNavAction ? "ultra-thin" : undefined}
        size={props.size === "sm" ? "icon" : "icon-lg"}
        title={props.label || undefined}
        // 顶部栏和列表行的图标按钮都应该是中性墨色；不写 tone 时
        // secondary 默认拿强调色，图标会发蓝。
        tone="neutral"
        variant={
          props.variant === "plain"
            ? "ghost"
            : props.variant === "filled"
              ? "default"
              : "secondary"
        }
        onClick={() => run(label, props.action, false)}
      >
        <Glyph size={props.size === "sm" ? 16 : 24} strokeWidth={2} aria-hidden />
      </OfficialButton>
    );
  },
});

export const Pressable = defineComponent({
  name: "Pressable",
  description:
    "让任意内容可点击，例如整张卡片或一个色块。需要 action；selected 会显示为选中态。",
  props: z.object({
    children: childrenSlot,
    action: z.any().optional(),
    selected: z.boolean().optional(),
    padding: z.number().optional(),
    background: colorSchema.optional(),
    radius: z.union([z.enum(["sm", "md", "lg", "xl", "full"]), z.number()]).optional(),
    label: z.string().optional().describe("发送给助手时的文字，省略时用固定文案。"),
  }),
  component: function PressableView({ props, renderNode }) {
    const run = useRunAction();
    const streaming = useIsStreaming();
    const radius =
      typeof props.radius === "number"
        ? props.radius
        : props.radius === "full"
          ? 999
          : props.radius === "xl"
            ? 20
            : props.radius === "lg"
              ? 16
              : props.radius === "md"
                ? 12
                : props.radius === "sm"
                  ? 8
                  : undefined;
    return (
      <button
        type="button"
        className={`hos7-pressable${props.selected ? " hos7-pressable--selected" : ""}`}
        style={{
          padding: step(props.padding),
          background: props.background,
          borderRadius: radius,
        }}
        disabled={streaming}
        onClick={() => run(props.label ?? "选择此项", props.action, false)}
      >
        {renderNode(props.children)}
      </button>
    );
  },
});

/* ------------------------------------------------------------------ 输入 */

export const Input = defineComponent({
  name: "Input",
  description:
    "单行文本或数字输入。第一个参数是绑定的 $变量；type 为 number 时保存数字，清空后为 null。rules 只在 Form 内生效。",
  props: z.object({
    value: reactive(
      z
        .union([z.string(), z.number()])
        .nullable()
        .optional()
        .describe("绑定的 $变量。"),
    ),
    label: z.string().optional(),
    type: z.enum(["text", "number", "password", "tel"]).optional(),
    placeholder: z.string().optional(),
    rules: rulesSchema.optional(),
    hint: z.string().optional().describe("字段下方的说明。"),
  }),
  component: function InputView({ props, statementId }) {
    const name = useFieldName(props.label, statementId);
    const field = useStateField(name, props.value);
    const rules = useFieldRules(name, props.rules, field.value);
    const numeric = props.type === "number";
    const [draft, setDraft] = useState<string | null>(null);

    return (
      <FieldShell label={props.label} required={rules.required} error={rules.error} hint={props.hint}>
        <OfficialInput
          aria-invalid={rules.error ? true : undefined}
          aria-label={props.label ? undefined : props.placeholder}
          aria-required={rules.required || undefined}
          inputMode={numeric ? "decimal" : props.type === "tel" ? "tel" : undefined}
          placeholder={props.placeholder}
          type={props.type === "password" ? "password" : "text"}
          value={draft ?? String(field.value ?? "")}
          onBlur={() => {
            setDraft(null);
            rules.check();
          }}
          onValueChange={(text) => {
            rules.clear();
            if (!numeric) {
              field.setValue(text);
              return;
            }
            setDraft(text);
            const parsed = Number(text.replace(/,/g, ""));
            if (text.trim() === "") field.setValue(null);
            else if (Number.isFinite(parsed)) field.setValue(parsed);
          }}
        />
      </FieldShell>
    );
  },
});

export const TextArea = defineComponent({
  name: "TextArea",
  description: "多行文本输入，rows 控制初始高度；放进 Form 时可以带 rules。",
  props: z.object({
    value: reactive(z.string().optional().describe("绑定的 $变量。")),
    label: z.string().optional(),
    placeholder: z.string().optional(),
    rows: z.number().optional(),
    rules: rulesSchema.optional(),
    hint: z.string().optional(),
  }),
  component: function TextAreaView({ props, statementId }) {
    const name = useFieldName(props.label, statementId);
    const field = useStateField(name, props.value ?? "");
    const rules = useFieldRules(name, props.rules, field.value);
    return (
      <FieldShell label={props.label} required={rules.required} error={rules.error} hint={props.hint}>
        <OfficialTextarea
          aria-invalid={rules.error ? true : undefined}
          aria-label={props.label ? undefined : props.placeholder}
          aria-required={rules.required || undefined}
          autoResize
          className="min-h-[120px]"
          placeholder={props.placeholder}
          style={props.rows ? { minHeight: 40 + props.rows * 22 } : undefined}
          value={String(field.value ?? "")}
          onBlur={() => rules.check()}
          onValueChange={(text) => {
            rules.clear();
            field.setValue(text);
          }}
        />
      </FieldShell>
    );
  },
});

export const Select = defineComponent({
  name: "Select",
  description:
    "胶囊下拉选择，适合超过 4 个的选项。options 是字符串或 {value, label} 列表；rules 只在 Form 内生效。",
  props: z.object({
    value: reactive(z.string().optional().describe("绑定的 $变量。")),
    options: z.array(optionSchema),
    label: z.string().optional(),
    placeholder: z.string().optional(),
    rules: rulesSchema.optional(),
    hint: z.string().optional(),
  }),
  component: function SelectView({ props, statementId }) {
    const name = useFieldName(props.label, statementId);
    const field = useStateField(name, props.value ?? "");
    const value = field.value == null ? "" : String(field.value);
    const rules = useFieldRules(name, props.rules, value);
    const options = optionList(props.options);
    return (
      <FieldShell label={props.label} required={rules.required} error={rules.error} hint={props.hint}>
        <div className="hos7-select-wrap">
          <select
            className={`hos7-select${value ? "" : " hos7-select--placeholder"}${
              rules.error ? " hos7-select--invalid" : ""
            }`}
            value={value}
            aria-label={props.label ? undefined : props.placeholder}
            aria-required={rules.required || undefined}
            aria-invalid={rules.error ? true : undefined}
            onChange={(event) => {
              rules.clear();
              field.setValue(event.target.value);
              rules.check();
            }}
          >
            <option value="" disabled>
              {props.placeholder ?? "请选择"}
            </option>
            {options.map((option: Option, index: number) => (
              <option key={`${option.value}-${index}`} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="hos7-select__chevron" size={18} strokeWidth={2} aria-hidden />
        </div>
      </FieldShell>
    );
  },
});

export const SearchBar = defineComponent({
  name: "SearchBar",
  description:
    "胶囊搜索框。value 绑定 $变量，结果可以在同一页用 $value 过滤；带 action 时按回车发送。",
  props: z.object({
    value: reactive(z.string().optional().describe("绑定的 $变量。")),
    placeholder: z.string().optional(),
    action: z.any().optional(),
  }),
  component: function SearchBarView({ props, statementId }) {
    const run = useRunAction();
    const field = useStateField(useFieldName("search", statementId), props.value ?? "");
    return (
      <form
        className="hos7-search"
        onSubmit={(event) => {
          event.preventDefault();
          if (props.action) run(String(field.value ?? ""), props.action, false);
        }}
      >
        <Search className="hos7-search__icon" size={18} strokeWidth={2} aria-hidden />
        <OfficialInput
          className="hos7-search__input"
          placeholder={props.placeholder ?? "搜索"}
          type="search"
          value={String(field.value ?? "")}
          onValueChange={(text) => field.setValue(text)}
        />
      </form>
    );
  },
});

/* ------------------------------------------------------------------ 行式字段 */

function RowField({
  title,
  description,
  error,
  children,
}: {
  title: string;
  description?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <ListItem>
      <ListItemContent>
        <ListItemTitle>{title}</ListItemTitle>
        {description ? <ListItemDescription>{description}</ListItemDescription> : null}
        {error ? (
          <span className="hos7-field__error" role="alert">
            {error}
          </span>
        ) : null}
      </ListItemContent>
      {children}
    </ListItem>
  );
}

export const Switch = defineComponent({
  name: "Switch",
  description:
    "开关。checked 绑定 $变量；放进 ListGroup 时自动变成 56px 的设置行，带标题和说明。",
  props: z.object({
    checked: reactive(z.boolean().optional().describe("绑定的 $变量。")),
    label: z.string().describe("开关的名称。"),
    description: z.string().optional(),
    rules: rulesSchema.optional(),
  }),
  component: function SwitchView({ props, statementId }) {
    const name = useFieldName(props.label, statementId);
    const field = useStateField(name, props.checked ?? false);
    const on = field.value === true;
    const rules = useFieldRules(name, props.rules, on || "");

    return (
      <RowField title={props.label} description={props.description} error={rules.error}>
        <label className="contents">
          <OfficialSwitch
            aria-invalid={rules.error ? true : undefined}
            aria-label={props.label}
            checked={on}
            onCheckedChange={(next) => {
              rules.clear();
              field.setValue(next);
            }}
          />
        </label>
      </RowField>
    );
  },
});

export const Stepper = defineComponent({
  name: "Stepper",
  description:
    "数值步进器：尾部一个 − 和 + 按钮，中间显示当前值。用于人数、数量、天数。value 绑定 $变量。",
  props: z.object({
    value: reactive(z.number().optional().describe("绑定的 $变量。")),
    label: z.string(),
    description: z.string().optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    step: z.number().optional(),
    unit: z.string().optional().describe("数值后的单位，例如 \"人\"。"),
  }),
  component: function StepperView({ props, statementId }) {
    const field = useStateField(useFieldName(props.label, statementId), props.value ?? 0);
    const min = props.min ?? 0;
    const max = props.max ?? 99;
    const delta = props.step ?? 1;
    const current = typeof field.value === "number" ? field.value : Number(field.value) || 0;
    const set = (next: number) => field.setValue(Math.min(max, Math.max(min, next)));

    return (
      <RowField title={props.label} description={props.description}>
        <div className="hos7-stepper">
          <OfficialButton
            aria-label={`减少${props.label}`}
            disabled={current <= min}
            size="icon"
            variant="secondary"
            onClick={() => set(current - delta)}
          >
            <Minus size={16} strokeWidth={2.4} aria-hidden />
          </OfficialButton>
          <span className="hos7-stepper__value" aria-live="polite">
            {current}
            {props.unit ?? ""}
          </span>
          <OfficialButton
            aria-label={`增加${props.label}`}
            disabled={current >= max}
            size="icon"
            variant="secondary"
            onClick={() => set(current + delta)}
          >
            <Plus size={16} strokeWidth={2.4} aria-hidden />
          </OfficialButton>
        </div>
      </RowField>
    );
  },
});

export const Checkbox = defineComponent({
  name: "Checkbox",
  description:
    "复选条目，checked 绑定 $变量。lineThrough 勾选后给文字加删除线，用于清单；rules 只接受 required。",
  props: z.object({
    checked: reactive(z.boolean().optional().describe("绑定的 $变量。")),
    label: z.string(),
    description: z.string().optional(),
    lineThrough: z.boolean().optional(),
    rules: rulesSchema.optional(),
  }),
  component: function CheckboxView({ props, statementId }) {
    const name = useFieldName(props.label, statementId);
    const field = useStateField(name, props.checked ?? false);
    const checked = field.value === true;
    const rules = useFieldRules(name, props.rules, checked || "");

    return (
      <ListItem className="px-0">
        <CheckboxGroup className="min-h-[52px] rounded-none">
          <OfficialCheckbox
            aria-invalid={rules.error ? true : undefined}
            checked={checked}
            onCheckedChange={(next) => {
              rules.clear();
              field.setValue(next);
            }}
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span
              className={
                props.lineThrough && checked
                  ? "text-[length:var(--text-base)] text-muted-foreground line-through"
                  : "text-[length:var(--text-base)] text-foreground"
              }
            >
              {props.label}
            </span>
            {props.description ? (
              <span className="text-[length:var(--text-sm)] text-muted-foreground">
                {props.description}
              </span>
            ) : null}
            {rules.error ? (
              <span className="hos7-field__error" role="alert">
                {rules.error}
              </span>
            ) : null}
          </span>
        </CheckboxGroup>
      </ListItem>
    );
  },
});

export const RadioGroup = defineComponent({
  name: "RadioGroup",
  description:
    "单选组。list 是行；cards 适合需要一句说明的选项；pills 是紧凑的行内胶囊。value 绑定 $变量。",
  props: z.object({
    value: reactive(z.string().optional().describe("绑定的 $变量。")),
    options: z.array(optionSchema),
    label: z.string().optional(),
    variant: z.enum(["list", "cards", "pills"]).optional(),
    rules: rulesSchema.optional(),
    hint: z.string().optional(),
  }),
  component: function RadioGroupView({ props, statementId }) {
    const name = useFieldName(props.label, statementId);
    const field = useStateField(name, props.value ?? "");
    const value = field.value == null ? "" : String(field.value);
    const rules = useFieldRules(name, props.rules, value);
    const options = optionList(props.options);
    const select = (next: string) => {
      rules.clear();
      field.setValue(next);
    };

    if (props.variant === "pills") {
      return (
        <FieldShell label={props.label} required={rules.required} error={rules.error} hint={props.hint}>
          <OfficialSegmentedControl value={value} onValueChange={select}>
            {options.map((option) => (
              <SegmentedControlItem key={option.value} value={option.value}>
                {option.label}
              </SegmentedControlItem>
            ))}
          </OfficialSegmentedControl>
        </FieldShell>
      );
    }

    return (
      <FieldShell label={props.label} required={rules.required} error={rules.error} hint={props.hint}>
        <OfficialRadioGroup
          className="flex flex-col gap-1"
          value={value}
          onValueChange={select}
          aria-invalid={rules.error ? true : undefined}
        >
          {options.map((option) => {
            const content = (
              <>
                <RadioGroupItem aria-label={option.description ? undefined : option.label} value={option.value} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[length:var(--text-base)] text-foreground">
                    {option.label}
                  </span>
                  {option.description ? (
                    <span className="text-[length:var(--text-sm)] text-muted-foreground">
                      {option.description}
                    </span>
                  ) : null}
                </span>
              </>
            );
            return props.variant === "cards" ? (
              <label
                key={option.value}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[var(--radius-16)] border border-border px-4 py-3 has-[:checked]:border-primary"
              >
                {content}
              </label>
            ) : (
              <label
                key={option.value}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[var(--radius-8)] px-3 hover:bg-(--harmony-comp-background-tertiary)"
              >
                {content}
              </label>
            );
          })}
        </OfficialRadioGroup>
      </FieldShell>
    );
  },
});

export const SegmentedControl = defineComponent({
  name: "SegmentedControl",
  description:
    "2 到 4 个短选项的行内切换，常用于切换视图或筛选。它是视图控件，不是表单字段，不进 Form。",
  props: z.object({
    value: reactive(z.string().optional().describe("绑定的 $变量。")),
    options: z.array(optionSchema),
    block: z.boolean().optional(),
  }),
  component: function SegmentedControlView({ props, statementId }) {
    const field = useStateField(useFieldName(undefined, statementId), props.value ?? "");
    const value = field.value == null ? "" : String(field.value);
    return (
      <OfficialSegmentedControl
        style={props.block === false ? { width: "fit-content" } : undefined}
        value={value}
        onValueChange={(next) => field.setValue(next)}
      >
        {optionList(props.options).map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </OfficialSegmentedControl>
    );
  },
});

export const Slider = defineComponent({
  name: "Slider",
  description:
    "滑块，value 绑定数值 $变量；label 与 unit（如 \"%\"、\"元\"）会显示在数值两侧。",
  props: z.object({
    value: reactive(z.number().optional().describe("绑定的 $变量。")),
    min: z.number().optional(),
    max: z.number().optional(),
    step: z.number().optional(),
    label: z.string().optional(),
    unit: z.string().optional(),
  }),
  component: function SliderView({ props, statementId }) {
    const field = useStateField(useFieldName(props.label, statementId), props.value ?? 0);
    const min = props.min ?? 0;
    const max = props.max ?? 100;
    const current = typeof field.value === "number" ? field.value : Number(field.value) || 0;
    return (
      <FieldShell label={props.label} hint={undefined}>
        <div className="hos7-slider__head">
          <span className="hos7-text hos7-text--sm hos7-text--secondary">当前值</span>
          <span className="hos7-slider__value">
            {current}
            {props.unit ?? ""}
          </span>
        </div>
        <OfficialSlider
          aria-label={props.label ?? "滑块"}
          max={max}
          min={min}
          step={props.step ?? 1}
          value={[current]}
          onValueChange={(next) => field.setValue(next[0] ?? min)}
        />
      </FieldShell>
    );
  },
});

/* ------------------------------------------------------------------ 日期 */

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toDate(text: unknown): Date | undefined {
  if (typeof text !== "string" || !DATE.test(text)) return undefined;
  const [y, m, d] = text.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 ? date : undefined;
}

function toText(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const DatePicker = defineComponent({
  name: "DatePicker",
  description:
    "日期选择，value 是 \"YYYY-MM-DD\" 字符串；min / max 限制可选范围。展开后是月历，只有一个日期，不选时间段。",
  props: z.object({
    value: reactive(
      z.string().optional().describe("绑定的 $变量，格式 YYYY-MM-DD。"),
    ),
    label: z.string().optional(),
    placeholder: z.string().optional(),
    min: z.string().optional(),
    max: z.string().optional(),
    rules: rulesSchema.optional(),
    hint: z.string().optional(),
  }),
  component: function DatePickerView({ props, statementId }) {
    const name = useFieldName(props.label, statementId);
    const field = useStateField(name, props.value ?? "");
    const value = typeof field.value === "string" ? field.value : "";
    const rules = useFieldRules(name, props.rules, value);
    const parsed = useMemo(() => toDate(value) ?? null, [value]);
    const min = toDate(props.min);
    const max = toDate(props.max);

    return (
      <FieldShell label={props.label} required={rules.required} error={rules.error} hint={props.hint}>
        <OfficialDatePicker
          aria-invalid={rules.error ? true : undefined}
          dateDisabled={(date) => Boolean((min && date < min) || (max && date > max))}
          filled
          placeholder={props.placeholder ?? "选择日期"}
          value={parsed}
          onValueChange={(date) => {
            rules.clear();
            field.setValue(date ? toText(date) : "");
          }}
        />
      </FieldShell>
    );
  },
});

/* ------------------------------------------------------------------ 表单 */

export const Form = defineComponent({
  name: "Form",
  description:
    "把字段组成一个表单。里面的 @ToAssistant 按钮会先校验每个字段的 rules，通过后连同字段值一起发送。",
  props: z.object({
    children: childrenSlot,
  }),
  component: function FormView({ props, renderNode, statementId }) {
    const id = useId();
    const validation = useCreateFormValidation();
    return (
      <FormValidationContext.Provider value={validation}>
        <FormNameContext.Provider value={statementId ?? id}>
          <div className="hos7-form">{renderNode(props.children)}</div>
        </FormNameContext.Provider>
      </FormValidationContext.Provider>
    );
  },
});

/* ------------------------------------------------------------------ 卡片上的可点区域 */

const TILE_SWATCH: Record<string, 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11> = {
  neutral: 1,
  brand: 1,
  success: 5,
  warning: 3,
  danger: 7,
};

export const Tile = defineComponent({
  name: "Tile",
  description:
    "快捷入口方块：图标、标题和一句说明，整体可点。Grid 里放 4 个组成 2×2 的快捷区。",
  props: z.object({
    title: z.string(),
    description: z.string().optional(),
    icon: z.string().optional(),
    action: z.any().optional(),
    tone: z.enum(["neutral", "brand", "success", "warning", "danger"]).optional(),
  }),
  component: function TileView({ props }) {
    const run = useRunAction();
    const Glyph = resolveIcon(props.icon ?? "grid");
    const tone = props.tone ?? "neutral";
    return (
      <button
        type="button"
        className="hos7-tile"
        onClick={() => run(props.title, props.action, true)}
      >
        <IconTile
          className={tone === "brand" ? "text-primary" : undefined}
          size="default"
          swatch={TILE_SWATCH[tone]}
        >
          <span data-slot="icon">
            <Glyph size={28} strokeWidth={1.9} aria-hidden />
          </span>
        </IconTile>
        <span className="hos7-tile__title">{props.title}</span>
        {props.description ? <span className="hos7-tile__desc">{props.description}</span> : null}
      </button>
    );
  },
});

export type { Option };
