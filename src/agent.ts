import { tool } from "@langchain/core/tools";
import { StateSchema } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { generateSystemPrompt } from "@openuidev/lang-core";
import { storeLangGraphHistory } from "@openuidev/server/langgraph";
import { createAgent, createMiddleware } from "langchain";
import { z } from "zod";
import librarySpec from "./generated/spec.json";
import { envOr, requiredEnv } from "./lib/env";
import { DEFAULT_MODEL } from "./lib/models";
import { executeGetWeather, getWeatherTool } from "./lib/tools/get-weather";

// 生成的 spec 里带着组件库和它的提示词选项；generateSystemPrompt 要求分开传入。
const { promptOptions, ...library } = librarySpec;

const getWeather = tool(
  async ({ location }, config) =>
    executeGetWeather(JSON.stringify({ location }), { signal: config.signal }),
  {
    name: "get_weather",
    description: getWeatherTool.description,
    schema: z.object({
      location: z.string().trim().min(1).describe("城市或地点名，例如 Berlin。"),
    }),
  },
);

const CloudAgentState = new StateSchema({
  conversationId: z.string(),
  turnStart: z.number().int().nonnegative(),
  model: z.string().default(DEFAULT_MODEL),
});

/**
 * `GENUI_LLM_BASE_URL` + `GENUI_LLM_PATH` 拼起来才是完整的 completions 地址，但
 * OpenAI SDK 会自己补上 `/chat/completions`，所以这里先把这段路径去掉。
 */
function llmBaseUrl() {
  const base = requiredEnv("GENUI_LLM_BASE_URL").replace(/\/+$/, "");
  const path = envOr("GENUI_LLM_PATH", "/v1/chat/completions").replace(/\/+$/, "");
  return base + path.replace(/\/chat\/completions$/, "");
}

/** 推理模型默认会思考，这些 token 到不了渲染器，除非明确关掉。 */
function thinkingDisabled() {
  return envOr("GENUI_LLM_THINKING", "disabled").toLowerCase() !== "enabled";
}

/** 任意 OpenAI 兼容的 chat completions 端点，通过 `GENUI_LLM_*` 配置。 */
function chatModel(model: string) {
  return new ChatOpenAI({
    model,
    apiKey: requiredEnv("GENUI_LLM_API_KEY"),
    streaming: true,
    useResponsesApi: false,
    configuration: { baseURL: llmBaseUrl() },
    ...(thinkingDisabled() ? { modelKwargs: { thinking: { type: "disabled" } } } : {}),
  });
}

const selectedModel = createMiddleware({
  name: "SelectedModel",
  stateSchema: CloudAgentState,
  wrapModelCall: async (request, handler) => {
    const { model } = request.state as unknown as { model: string };
    return handler({ ...request, model: chatModel(model) });
  },
});

const persistTurn = createMiddleware({
  name: "OpenUICloudHistory",
  stateSchema: CloudAgentState,
  afterAgent: async (state) => {
    // 只有部署在 OpenUI Cloud 上时，才有地方保存这一轮对话。
    if (!process.env.THESYS_API_KEY) return;
    // 一次写入完整的一轮：新的用户消息、助手消息、工具调用和工具结果；
    // 已经重放过的历史不要重复保存。
    await storeLangGraphHistory({
      apiKey: requiredEnv("THESYS_API_KEY"),
      conversationId: state.conversationId,
      messages: state.messages.slice(state.turnStart),
    });
  },
});

/** LangGraph 负责工具循环；模型来自 `GENUI_LLM_*`。 */
function buildGraph() {
  return createAgent({
    model: chatModel(DEFAULT_MODEL),
    tools: [getWeather],
    // 模型前面没有 Gateway，所以提示词在这里生成，而不是交给 Cloud 的
    // 提示词组装器（`cloud: true`）。
    systemPrompt: generateSystemPrompt({ library, promptOptions }),
    stateSchema: CloudAgentState,
    middleware: [selectedModel, persistTurn],
  });
}

let cachedGraph: ReturnType<typeof buildGraph> | undefined;

/**
 * 第一次用到时才创建，不在模块加载时创建：`GENUI_LLM_API_KEY` 要等到有聊天请求
 * 才读取，所以 `next build` 和界面加载都不需要 key。
 */
export function getGraph() {
  cachedGraph ??= buildGraph();
  return cachedGraph;
}
