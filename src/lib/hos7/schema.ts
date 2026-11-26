/**
 * HOS7 组件库共用的 Zod 片段。
 *
 * 这些 schema 决定模型在 OpenUI Lang 中看到的函数签名（`Node[]`、`Color`、
 * `Length`、`Rules` 等），因此类型别名通过 `tagSchemaId` 标注，渲染器只负责
 * 把值画成鸿蒙规范的样子。
 */
import { reactive, tagSchemaId } from "@openuidev/react-lang";
import { z } from "zod";

/** 任意子组件（或子组件列表），打印为 `Node[]`。 */
export const node = z.any();
tagSchemaId(node, "Node");

export const children = z.array(node);

/** 语义颜色 token 或 CSS 颜色，打印为 `Color`。 */
export const color = z.string();
tagSchemaId(color, "Color");

/** 像素数字或 CSS 长度，打印为 `Length`。 */
export const length = z.union([z.number(), z.string()]);
tagSchemaId(length, "Length");

export const align = z.enum(["start", "center", "end", "stretch"]);
export const justify = z.enum(["start", "center", "end", "between"]);

export const tone = z.enum(["neutral", "brand", "success", "warning", "danger"]);

/** 表单字段的校验规则，打印为 `Rules`。 */
export const rulesSchema = z.object({
  required: z.boolean().optional(),
  email: z.boolean().optional(),
  url: z.boolean().optional(),
  numeric: z.boolean().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  pattern: z.string().optional(),
});
tagSchemaId(rulesSchema, "Rules");

/** 字符串选项，或带 value/label 的对象选项。 */
export const option = z.union([
  z.string(),
  z.object({
    value: z.string(),
    label: z.string(),
    description: z.string().optional(),
  }),
]);

export const choice = option;

export type Option = { value: string; label: string; description?: string };

/** 把模型写的松散选项收成 { value, label }，忽略空项。 */
export function toOption(raw: unknown): Option | null {
  if (raw == null) return null;
  if (typeof raw !== "object") {
    return { value: String(raw), label: String(raw) };
  }
  const { value, label, description } = raw as {
    value?: unknown;
    label?: unknown;
    description?: unknown;
  };
  const text = label ?? value;
  if (text == null) return null;
  return {
    value: String(value ?? label),
    label: String(text),
    ...(typeof description === "string" ? { description } : {}),
  };
}

export function optionList(raw: unknown): Option[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .flat()
    .map(toOption)
    .filter((item): item is Option => item !== null);
}

/** 带值的选项列表，供 Select / RadioGroup / SegmentedControl / Chart 复用。 */
export { reactive };
