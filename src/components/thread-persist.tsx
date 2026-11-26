"use client";

import type { LocalChatStorage } from "@/lib/local-chat-storage";
import { useThread, useThreadList } from "@openuidev/react-ui";
import { useEffect, useRef } from "react";

/**
 * 把当前对话写进 localStorage，并在刷新后回到上次打开的对话。
 *
 * 为什么需要这个组件：`ChatStorage` 只有 createThread / getMessages 这类接口，
 * 没有「保存消息」的方法——OpenUI Cloud 把消息存在服务端的生成平面。所以这里
 * 订阅聊天 store，在消息变化时调用 `storage.saveMessages()`。
 *
 * 它作为 `<AgentInterface>` 的普通子节点挂载（未匹配的插槽子节点会原样渲染，
 * 因此能在 ChatProvider 内部使用 `useThread`）。
 */
export function ThreadPersist({
  storage,
  enabled,
}: {
  storage: LocalChatStorage;
  enabled: boolean;
}) {
  const selectedThreadId = useThreadList((s) => s.selectedThreadId);
  const selectThread = useThreadList((s) => s.selectThread);
  const messages = useThread((s) => s.messages);
  const isRunning = useThread((s) => s.isRunning);
  const isLoadingMessages = useThread((s) => s.isLoadingMessages);

  // pagehide / 切后台时的事件回调拿不到最新闭包，这里始终保留一份。
  const latest = useRef({ threadId: selectedThreadId, messages });
  useEffect(() => {
    latest.current = { threadId: selectedThreadId, messages };
  }, [selectedThreadId, messages]);

  const restored = useRef(false);
  const lastWrite = useRef(0);

  // 刷新页面后回到上次的对话（只在挂载时执行一次）。
  useEffect(() => {
    if (!enabled || restored.current) return;
    restored.current = true;
    if (selectedThreadId) return;
    const last = storage.getLastThreadId();
    if (last && storage.getThread(last)) selectThread(last);
  }, [enabled, selectedThreadId, selectThread, storage]);

  // 消息变化时写盘：流式输出期间最多每秒写一次，输出结束后立刻落盘。
  useEffect(() => {
    if (!enabled || !selectedThreadId || isLoadingMessages) return;
    if (messages.length === 0) return;
    const threadId = selectedThreadId;
    const wait = isRunning ? Math.max(0, 1000 - (Date.now() - lastWrite.current)) : 0;
    const timer = window.setTimeout(() => {
      storage.saveMessages(threadId, messages);
      lastWrite.current = Date.now();
    }, wait);
    return () => window.clearTimeout(timer);
  }, [enabled, selectedThreadId, messages, isRunning, isLoadingMessages, storage]);

  // 关闭页面或切到后台时补写一次，避免最后一次防抖还没触发就丢了。
  useEffect(() => {
    if (!enabled) return;
    const flush = () => {
      const { threadId, messages: pending } = latest.current;
      if (!threadId || pending.length === 0) return;
      storage.saveMessages(threadId, pending);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [enabled, storage]);

  return null;
}
