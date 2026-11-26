import type { ModelOption } from "@openuidev/react-ui";

/** 要和 `.env` 里的 `GENUI_LLM_MODEL` 保持一致——路由会拒绝其他 id。 */
export const DEFAULT_MODEL = "deepseek-v4.1-flash";

// 应用只连一个 OpenAI 兼容端点（`.env` 里的 `GENUI_LLM_*`），
// 所以切换器里只提供这一个模型。
export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: DEFAULT_MODEL,
    name: "DeepSeek V4.1 Flash",
    group: "Custom gateway",
  },
];

const MODEL_IDS = new Set(MODEL_OPTIONS.map((model) => model.id));

/** 不传时用默认值；不认识时返回 null（路由会拒绝）。 */
export function resolveRequestedModel(model: unknown): string | null {
  if (model === undefined || model === null || model === "") return DEFAULT_MODEL;
  return typeof model === "string" && MODEL_IDS.has(model) ? model : null;
}
