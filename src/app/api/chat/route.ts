import { getGraph } from "@/agent";
import { resolveRequestedModel } from "@/lib/models";
import {
  coerceMessageLikeToMessage,
  isHumanMessage,
  type BaseMessageLike,
} from "@langchain/core/messages";

export const runtime = "nodejs";

/** 以流式返回原生 LangGraph 事件；浏览器会提供完整对话。 */
export async function POST(request: Request) {
  const {
    messages: input,
    threadId,
    model: requestedModel,
  } = (await request.json()) as {
    messages?: BaseMessageLike[];
    threadId?: string;
    model?: unknown;
  };

  if (!Array.isArray(input) || input.length === 0) {
    return Response.json({ error: "messages must be a non-empty array" }, { status: 400 });
  }

  if (typeof threadId !== "string" || !threadId.trim()) {
    return Response.json({ error: "threadId is required" }, { status: 400 });
  }

  let messages;
  try {
    messages = input.map(coerceMessageLikeToMessage);
  } catch {
    return Response.json(
      { error: "messages must contain valid LangGraph messages" },
      { status: 400 },
    );
  }
  const question = messages.at(-1)!;
  if (!isHumanMessage(question)) {
    return Response.json({ error: "messages must end with a user message" }, { status: 400 });
  }

  const model = resolveRequestedModel(requestedModel);
  if (!model) {
    return Response.json({ error: "model is not available in this agent" }, { status: 400 });
  }

  if (!process.env.GENUI_LLM_API_KEY) {
    return Response.json(
      {
        error:
          "GENUI_LLM_API_KEY is not set. Fill in GENUI_LLM_BASE_URL, GENUI_LLM_API_KEY and GENUI_LLM_MODEL in .env, then restart `npm run dev`.",
      },
      { status: 503 },
    );
  }

  const stream = await getGraph().stream(
    { messages, model, conversationId: threadId, turnStart: messages.length - 1 },
    { streamMode: "messages", encoding: "text/event-stream", signal: request.signal },
  );

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
