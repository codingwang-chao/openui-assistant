"use client";

import { library } from "@/lib/library";
import {
  useThread,
  type AssistantMessage as AssistantMessageData,
  type Message,
} from "@openuidev/react-headless";
import {
  BuiltinActionType,
  Renderer,
  buildMessage,
  parseMessage,
  type LibraryActionEvent,
} from "@openuidev/react-lang";
import { useCallback, useMemo } from "react";

import { LangCode } from "./lang-code";

/** 只有最后一条助手消息算「流式中」，与库里的 GenUIAssistantMessage 判断一致。 */
function getLastAssistantId(messages: Message[]): string | null {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (!message) continue;
    if (message.role === "assistant") return message.id;
    if (message.role === "user") return null;
  }
  return null;
}

/** 把 continue_conversation 动作存成用户消息；格式与库里的 buildActionUserMessage 相同。 */
function buildActionUserMessage(event: LibraryActionEvent<typeof library>): string {
  const context: unknown[] = [`User clicked: ${event.humanFriendlyMessage}`];
  const actionContext = event.params?.["context"];
  if (event.formState || actionContext !== undefined) {
    context.push(event.formState ?? {});
  }
  if (actionContext !== undefined) context.push(actionContext);
  const built = buildMessage({ content: event.humanFriendlyMessage, context });
  // 没有文案时只保留 context 行，与库里的行为保持一致。
  return event.humanFriendlyMessage ? built : built.slice(built.indexOf("\n") + 1);
}

/**
 * 助手消息：渲染 OpenUI Lang 页面，并在页面下方加一个可展开的源码面板。
 *
 * 库的 `GenUIAssistantMessage` 没有这个插槽，也没有对外导出，所以这里按同样的
 * 结构（同样的类名、同样的解析 / 表单状态 / 动作处理）重建；容器样式仍由
 * react-ui 的 CSS 提供。当前应用没有配置助手头像，因此固定使用 `--without-logo`。
 */
export function AssistantMessage({ message }: { message: Message }) {
  if (message.role !== "assistant") return null;
  return <AssistantMessageBody message={message} />;
}

function AssistantMessageBody({ message }: { message: AssistantMessageData }) {
  const messages = useThread((s) => s.messages);
  const isRunning = useThread((s) => s.isRunning);
  const processMessage = useThread((s) => s.processMessage);
  const updateMessage = useThread((s) => s.updateMessage);

  const raw = typeof message.content === "string" ? message.content : null;

  const isStreaming = useMemo(
    () => isRunning && getLastAssistantId(messages) === message.id,
    [isRunning, messages, message.id],
  );

  // parseMessage 会去掉协议标记行，并分离出持久化的表单状态。
  const parsed = useMemo(
    () => (raw ? parseMessage(raw, { streaming: isStreaming }) : null),
    [raw, isStreaming],
  );

  const content = parsed?.content ?? null;
  const context = parsed?.context ?? null;
  const attributes = parsed?.attributes;

  const initialState = useMemo(() => {
    if (Array.isArray(context) && typeof context[0] === "object") {
      return context[0] as Record<string, unknown>;
    }
    if (context && typeof context === "object" && !Array.isArray(context)) {
      return context as Record<string, unknown>;
    }
    return undefined;
  }, [context]);

  // 表单状态跟着消息一起存，刷新或切换对话后控件能回到原来的值。
  const handleStateUpdate = useCallback(
    (state: Record<string, unknown>) => {
      const hasState = Object.keys(state).length > 0;
      const fullMessage = buildMessage({
        content: content ?? "",
        attributes,
        context: hasState ? [state] : undefined,
      });
      updateMessage({ ...message, content: fullMessage });
    },
    [updateMessage, message, content, attributes],
  );

  const handleAction = useCallback(
    (event: LibraryActionEvent<typeof library>) => {
      if (event.type === BuiltinActionType.ContinueConversation) {
        processMessage({ role: "user", content: buildActionUserMessage(event) });
        return;
      }
      if (event.type === BuiltinActionType.OpenUrl) {
        const url = event.params?.["url"];
        if (typeof url === "string" && url) window.open(url, "_blank");
      }
      // 自定义动作交给上层；本应用没有注册 onAction，和库的默认行为一致。
    },
    [processMessage],
  );

  return (
    <div className="openui-shell-thread-message-assistant openui-shell-thread-message-assistant--without-logo">
      <div className="openui-shell-thread-message-assistant__content">
        {content && (
          <Renderer
            response={content}
            library={library}
            isStreaming={isStreaming}
            onAction={handleAction}
            onStateUpdate={handleStateUpdate}
            initialState={initialState}
          />
        )}
        {content && <LangCode program={content} streaming={isStreaming} />}
      </div>
    </div>
  );
}
